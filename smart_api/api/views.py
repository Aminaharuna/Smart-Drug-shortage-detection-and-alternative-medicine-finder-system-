from django.shortcuts import render
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny, IsAuthenticated
from .models import User, Pharmacy, Drugs, Order, Delivery, Payment, ActivityLog
from .serializers import (
    UserSerializer, UserRegisterSerializer, LoginSerializer,
    PharmacySerializer, DrugsSerializer, OrderSerializer, 
    DeliverySerializer, PaymentSerializer, ActivityLogSerializer
)

# Create your views here.

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    @action(detail=False, methods=['post'], permission_classes=[AllowAny])
    def login(self, request):
        """Email and password login"""
        serializer = LoginSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data['user']
            token, created = Token.objects.get_or_create(user=user)
            return Response({
                'token': token.key,
                'user': UserSerializer(user).data,
                'message': 'Login successful'
            }, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['post'], permission_classes=[AllowAny])
    def register(self, request):
        """User registration with email"""
        serializer = UserRegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            token, created = Token.objects.get_or_create(user=user)
            return Response({
                'token': token.key,
                'user': UserSerializer(user).data,
                'message': 'Registration successful'
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated])
    def logout(self, request):
        """User logout"""
        request.user.auth_token.delete()
        return Response({'message': 'Logout successful'}, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def all_users(self, request):
        """Admin - Get all users"""
        if request.user.role != 'admin':
            return Response({'detail': 'Only admins can access all users.'}, status=status.HTTP_403_FORBIDDEN)
        
        role = request.query_params.get('role', None)
        if role:
            users = User.objects.filter(role=role)
        else:
            users = User.objects.all()
        
        serializer = UserSerializer(users, many=True)
        return Response({
            'count': users.count(),
            'users': serializer.data
        })

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def user_activities(self, request):
        """Admin - Get all user activities"""
        if request.user.role != 'admin':
            return Response({'detail': 'Only admins can access user activities.'}, status=status.HTTP_403_FORBIDDEN)
        
        user_id = request.query_params.get('user_id', None)
        limit = int(request.query_params.get('limit', 100))
        
        if user_id:
            activities = ActivityLog.objects.filter(user_id=user_id).order_by('-timestamp')[:limit]
        else:
            activities = ActivityLog.objects.all().order_by('-timestamp')[:limit]
        
        serializer = ActivityLogSerializer(activities, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def admin_dashboard_stats(self, request):
        """Admin - Dashboard statistics"""
        if request.user.role != 'admin':
            return Response({'detail': 'Only admins can access this.'}, status=status.HTTP_403_FORBIDDEN)
        
        stats = {
            'total_users': User.objects.count(),
            'total_pharmacists': User.objects.filter(role='pharmacist').count(),
            'total_patients': User.objects.filter(role='patient').count(),
            'total_pharmacy_owners': User.objects.filter(role='pharmacy_owner').count(),
            'total_delivery_persons': User.objects.filter(role='delivery_person').count(),
            'total_pharmacies': Pharmacy.objects.count(),
            'total_medicines': Drugs.objects.count(),
            'total_orders': Order.objects.count(),
            'total_deliveries': Delivery.objects.count(),
            'pending_orders': Order.objects.filter(status='pending').count(),
        }
        return Response(stats)

    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated])
    def log_activity(self, request):
        """Log user activity"""
        action = request.data.get('action')
        description = request.data.get('description', '')
        
        # Get client IP
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        ip = x_forwarded_for.split(',')[0] if x_forwarded_for else request.META.get('REMOTE_ADDR')
        
        ActivityLog.objects.create(
            user=request.user,
            action=action,
            description=description,
            ip_address=ip
        )
        return Response({'message': 'Activity logged'})

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def my_pharmacies(self, request):
        if request.user.role not in ['pharmacy_owner', 'pharmacist']:
            return Response({'detail': 'Only pharmacy owners and pharmacists can access their pharmacies.'}, status=status.HTTP_403_FORBIDDEN)

        if request.user.role == 'pharmacy_owner':
            pharmacies = Pharmacy.objects.filter(owner=request.user)
        else:
            pharmacies = request.user.assigned_pharmacies.all()

        serializer = PharmacySerializer(pharmacies, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def pending_pharmacists(self, request):
        if request.user.role != 'pharmacy_owner':
            return Response({'detail': 'Only pharmacy owners can access pending pharmacists.'}, status=status.HTTP_403_FORBIDDEN)

        pharmacies = Pharmacy.objects.filter(owner=request.user)
        pending_users = User.objects.filter(role='pharmacist', approval_status='pending').filter(assigned_pharmacies__in=pharmacies).distinct()
        serializer = UserSerializer(pending_users, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def approve_pharmacist(self, request, pk=None):
        if request.user.role != 'pharmacy_owner':
            return Response({'detail': 'Only pharmacy owners can approve pharmacists.'}, status=status.HTTP_403_FORBIDDEN)

        pharmacist = self.get_object()
        if pharmacist.role != 'pharmacist':
            return Response({'detail': 'Only pharmacists can be approved.'}, status=status.HTTP_400_BAD_REQUEST)

        pharmacist.approval_status = 'approved'
        pharmacist.is_active = True
        pharmacist.save(update_fields=['approval_status', 'is_active'])
        return Response({'message': f'{pharmacist.username} approved successfully.'})

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def reject_pharmacist(self, request, pk=None):
        if request.user.role != 'pharmacy_owner':
            return Response({'detail': 'Only pharmacy owners can reject pharmacists.'}, status=status.HTTP_403_FORBIDDEN)

        pharmacist = self.get_object()
        if pharmacist.role != 'pharmacist':
            return Response({'detail': 'Only pharmacists can be rejected.'}, status=status.HTTP_400_BAD_REQUEST)

        pharmacist.approval_status = 'rejected'
        pharmacist.is_active = False
        pharmacist.save(update_fields=['approval_status', 'is_active'])
        return Response({'message': f'{pharmacist.username} rejected successfully.'})

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def medicines_report(self, request):
        if request.user.role != 'pharmacy_owner':
            return Response({'detail': 'Only pharmacy owners can access medicine reports.'}, status=status.HTTP_403_FORBIDDEN)

        pharmacies = Pharmacy.objects.filter(owner=request.user)
        medicines = Drugs.objects.filter(pharmacy__in=pharmacies).values(
            'id', 'name', 'description', 'price', 'quantity', 'quality', 'pharmacy__name', 'pharmacy__id'
        ).order_by('pharmacy__name', 'name')

        return Response({
            'medicines': list(medicines),
            'total_pharmacies': pharmacies.count()
        })

class PharmacyViewSet(viewsets.ModelViewSet):
    queryset = Pharmacy.objects.all()
    serializer_class = PharmacySerializer

class DrugsViewSet(viewsets.ModelViewSet):
    queryset = Drugs.objects.all()
    serializer_class = DrugsSerializer
    
    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated])
    def pharmacist_add_medicine(self, request):
        """Pharmacist add/update medicine"""
        if request.user.role != 'pharmacist':
            return Response({'detail': 'Only pharmacists can add medicines.'}, status=status.HTTP_403_FORBIDDEN)
        
        pharmacy_id = request.data.get('pharmacy_id') or request.data.get('pharmacy') or request.data.get('pharmacyId')
        pharmacies = request.user.assigned_pharmacies.all()
        pharmacy = pharmacies.filter(id=pharmacy_id).first()
        
        if not pharmacy_id:
            return Response({'detail': 'Please select a pharmacy for this medicine.'}, status=status.HTTP_400_BAD_REQUEST)

        if not pharmacy:
            return Response({'detail': 'Pharmacy not assigned to this pharmacist.'}, status=status.HTTP_403_FORBIDDEN)
        
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            # Log activity
            ActivityLog.objects.create(
                user=request.user,
                action='add_medicine',
                description=f"Added medicine: {serializer.validated_data.get('name')}"
            )
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def pharmacist_medicines(self, request):
        """Get medicines for pharmacist"""
        if request.user.role != 'pharmacist':
            return Response({'detail': 'Only pharmacists can access this.'}, status=status.HTTP_403_FORBIDDEN)
        
        pharmacies = request.user.assigned_pharmacies.all()
        medicines = Drugs.objects.filter(pharmacy__in=pharmacies)
        serializer = self.get_serializer(medicines, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def search_medicines(self, request):
        """Patient search medicines"""
        search_query = request.query_params.get('q', '')
        location = request.query_params.get('pharmacy_id', None)
        
        medicines = Drugs.objects.filter(name__icontains=search_query)
        
        if location:
            medicines = medicines.filter(pharmacy_id=location)
        
        # Return with pharmacy info
        results = []
        for medicine in medicines:
            results.append({
                'id': medicine.id,
                'name': medicine.name,
                'description': medicine.description,
                'price': medicine.price,
                'quantity': medicine.quantity,
                'quality': medicine.quality,
                'pharmacy': {
                    'id': medicine.pharmacy.id,
                    'name': medicine.pharmacy.name,
                    'address': medicine.pharmacy.address,
                    'contact': medicine.pharmacy.contact
                }
            })
        
        return Response(results)

class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer

class DeliveryViewSet(viewsets.ModelViewSet):
    queryset = Delivery.objects.all()
    serializer_class = DeliverySerializer
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def delivery_pending_orders(self, request):
        """Get pending delivery orders for delivery person"""
        if request.user.role != 'delivery_person':
            return Response({'detail': 'Only delivery persons can access this.'}, status=status.HTTP_403_FORBIDDEN)
        
        deliveries = Delivery.objects.filter(delivery_person=request.user, status='pending')
        serializer = self.get_serializer(deliveries, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def accept_order(self, request, pk=None):
        """Delivery person accept order"""
        if request.user.role != 'delivery_person':
            return Response({'detail': 'Only delivery persons can accept orders.'}, status=status.HTTP_403_FORBIDDEN)
        
        delivery = self.get_object()
        delivery.delivery_person = request.user
        delivery.status = 'accepted'
        delivery.save()
        
        # Log activity
        ActivityLog.objects.create(
            user=request.user,
            action='other',
            description=f"Accepted delivery for order {delivery.order.id}"
        )
        
        serializer = self.get_serializer(delivery)
        return Response(serializer.data)

class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.all()
    serializer_class = PaymentSerializer

class ActivityLogViewSet(viewsets.ModelViewSet):
    queryset = ActivityLog.objects.all()
    serializer_class = ActivityLogSerializer
    permission_classes = [IsAuthenticated]
    
    def list(self, request, *args, **kwargs):
        """List only own activities unless admin"""
        if request.user.role == 'admin':
            return super().list(request, *args, **kwargs)
        else:
            self.queryset = ActivityLog.objects.filter(user=request.user)
            return super().list(request, *args, **kwargs)

