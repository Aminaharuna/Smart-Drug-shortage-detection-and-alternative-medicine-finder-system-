from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework.authtoken.models import Token

from .models import Pharmacy, Drugs, User
from .serializers import UserRegisterSerializer


class UserRegistrationTests(TestCase):
    def test_accepts_legacy_title_case_roles(self):
        patient_payload = {
            'email': 'patient.legacy@example.com',
            'username': 'patientlegacy',
            'password': 'strongpass123',
            'password2': 'strongpass123',
            'phone': '0712345678',
            'role': 'Patient',
        }
        patient_serializer = UserRegisterSerializer(data=patient_payload)

        self.assertTrue(patient_serializer.is_valid(), patient_serializer.errors)
        patient_user = patient_serializer.save()
        self.assertEqual(patient_user.role, 'patient')

        delivery_payload = {
            'email': 'delivery.legacy@example.com',
            'username': 'deliverylegacy',
            'password': 'strongpass123',
            'password2': 'strongpass123',
            'phone': '0712345678',
            'role': 'Delivery Person',
        }
        delivery_serializer = UserRegisterSerializer(data=delivery_payload)

        self.assertTrue(delivery_serializer.is_valid(), delivery_serializer.errors)
        delivery_user = delivery_serializer.save()
        self.assertEqual(delivery_user.role, 'delivery_person')


class PharmacistMedicineTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.owner = User.objects.create_user(email='owner@example.com', username='owner', password='strongpass123', role='pharmacy_owner')
        self.pharmacy = Pharmacy.objects.create(name='Test Pharmacy', address='Test Address', owner=self.owner)
        self.pharmacist = User.objects.create_user(email='pharmacist@example.com', username='pharmacist', password='strongpass123', role='pharmacist')
        self.pharmacist.assigned_pharmacies.add(self.pharmacy)
        self.pharmacist.is_active = True
        self.pharmacist.save(update_fields=['is_active'])
        self.token, _ = Token.objects.get_or_create(user=self.pharmacist)

    def test_pharmacist_can_view_assigned_pharmacies(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token.key}')

        response = self.client.get(reverse('user-my-pharmacies'))

        self.assertEqual(response.status_code, 200, response.content)
        self.assertEqual(len(response.json()), 1)
        self.assertEqual(response.json()[0]['id'], self.pharmacy.id)

    def test_pharmacist_can_add_medicine_with_pharmacy_field(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.token.key}')

        response = self.client.post(reverse('drugs-pharmacist-add-medicine'), {
            'name': 'Paracetamol',
            'description': 'Pain relief tablet',
            'quantity': 25,
            'price': '3.50',
            'quality': 'good',
            'pharmacy': self.pharmacy.id,
        }, format='json')

        self.assertEqual(response.status_code, 201, response.content)
        self.assertEqual(Drugs.objects.filter(pharmacy=self.pharmacy).count(), 1)
        self.assertEqual(Drugs.objects.get(pharmacy=self.pharmacy).quantity, 25)
