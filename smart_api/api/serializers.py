from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import User, Pharmacy, Drugs, Order, Delivery, Payment, ActivityLog


def normalize_role(role):
    if not role:
        return role

    normalized = str(role).strip().lower()
    role_mapping = {
        'patient': 'patient',
        'pharmacist': 'pharmacist',
        'pharmacy owner': 'pharmacy_owner',
        'pharmacy_owner': 'pharmacy_owner',
        'delivery person': 'delivery_person',
        'delivery_person': 'delivery_person',
        'admin': 'admin',
    }
    return role_mapping.get(normalized, normalized)


class UserSerializer(serializers.ModelSerializer):
    assigned_pharmacy_ids = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'email', 'username', 'phone', 'role', 'is_active', 'approval_status', 'assigned_pharmacy_ids', 'first_name', 'last_name']
        extra_kwargs = {'password': {'write_only': True}}

    def get_assigned_pharmacy_ids(self, obj):
        return list(obj.assigned_pharmacies.values_list('id', flat=True))

class UserRegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    password2 = serializers.CharField(write_only=True, min_length=6)
    role = serializers.CharField(write_only=True)
    pharmacy_name = serializers.CharField(required=False, allow_blank=True)
    pharmacy_address = serializers.CharField(required=False, allow_blank=True)
    pharmacy_contact = serializers.CharField(required=False, allow_blank=True)
    pharmacy_email = serializers.EmailField(required=False, allow_blank=True)
    selected_pharmacy_ids = serializers.ListField(child=serializers.IntegerField(), required=False, allow_empty=True, write_only=True)

    class Meta:
        model = User
        fields = ['email', 'username', 'password', 'password2', 'phone', 'role', 'pharmacy_name', 'pharmacy_address', 'pharmacy_contact', 'pharmacy_email', 'selected_pharmacy_ids']

    def validate_role(self, value):
        return normalize_role(value)

    def validate(self, data):
        if data['password'] != data['password2']:
            raise serializers.ValidationError({'password': 'Passwords do not match'})

        role = normalize_role(data.get('role'))
        data['role'] = role

        if role == 'pharmacist' and not data.get('selected_pharmacy_ids'):
            raise serializers.ValidationError({'selected_pharmacy_ids': 'Select at least one pharmacy to work with.'})

        if role == 'pharmacy_owner' and not data.get('pharmacy_name'):
            raise serializers.ValidationError({'pharmacy_name': 'Please provide a pharmacy name.'})

        return data

    def create(self, validated_data):
        validated_data.pop('password2')
        selected_pharmacy_ids = validated_data.pop('selected_pharmacy_ids', [])
        pharmacy_name = validated_data.pop('pharmacy_name', '')
        pharmacy_address = validated_data.pop('pharmacy_address', '')
        pharmacy_contact = validated_data.pop('pharmacy_contact', '')
        pharmacy_email = validated_data.pop('pharmacy_email', '')
        password = validated_data.pop('password')
        email = validated_data.pop('email')

        user = User.objects.create_user(email=email, password=password, **validated_data)

        if user.role == 'pharmacy_owner':
            Pharmacy.objects.create(
                name=pharmacy_name or f"{user.username}'s Pharmacy",
                address=pharmacy_address or 'Not provided',
                contact=pharmacy_contact or '',
                email=pharmacy_email or user.email,
                owner=user,
            )

        if user.role == 'pharmacist':
            user.approval_status = 'pending'
            user.is_active = True  # Allow login, approval_status controls permissions
            user.save(update_fields=['approval_status', 'is_active'])
            for pharmacy_id in selected_pharmacy_ids:
                pharmacy = Pharmacy.objects.filter(id=pharmacy_id).first()
                if pharmacy:
                    user.assigned_pharmacies.add(pharmacy)

        return user

class LoginSerializer(serializers.Serializer):
    email_or_username = serializers.CharField(required=False, allow_blank=True)
    email = serializers.EmailField(required=False, allow_blank=True)
    username = serializers.CharField(required=False, allow_blank=True)
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        # Get login credential from any of the fields
        email_or_username = data.get('email_or_username') or data.get('email') or data.get('username')
        password = data.get('password')

        if not email_or_username or not password:
            raise serializers.ValidationError('Email or username and password are required')

        # Django authenticates this custom user model by email. Resolve a supplied
        # username to its email first so both login methods are supported.
        login_email = email_or_username
        if '@' not in email_or_username:
            account = User.objects.filter(username=email_or_username).only('email').first()
            if account:
                login_email = account.email

        user = authenticate(
            request=self.context.get('request'),
            username=login_email,
            password=password,
        )
        if not user:
            raise serializers.ValidationError('Invalid email/username or password')

        data['user'] = user
        return data

class PharmacySerializer(serializers.ModelSerializer):
    class Meta:
        model = Pharmacy
        fields = "__all__"

class DrugsSerializer(serializers.ModelSerializer): 
    class Meta:
        model = Drugs
        fields = "__all__"

class OrderSerializer(serializers.ModelSerializer): 
    class Meta:
        model = Order
        fields = "__all__"

class DeliverySerializer(serializers.ModelSerializer):
    class Meta:
        model = Delivery
        fields = "__all__"

class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = "__all__"

class ActivityLogSerializer(serializers.ModelSerializer):
    user_email = serializers.CharField(source='user.email', read_only=True)
    user_role = serializers.CharField(source='user.role', read_only=True)
    
    class Meta:
        model = ActivityLog
        fields = ['id', 'user', 'user_email', 'user_role', 'action', 'description', 'timestamp', 'ip_address']

