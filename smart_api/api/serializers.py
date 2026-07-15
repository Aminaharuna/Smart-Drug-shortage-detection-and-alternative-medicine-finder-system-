from rest_framework import serializers
from .models import User, Pharmacy, Drugs, Order, Delivery, Payment

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = "__all__"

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

        