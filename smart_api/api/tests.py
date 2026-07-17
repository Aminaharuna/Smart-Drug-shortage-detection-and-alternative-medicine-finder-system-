from django.test import TestCase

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
