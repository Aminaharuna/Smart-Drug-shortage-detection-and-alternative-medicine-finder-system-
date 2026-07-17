from django.contrib import admin
from django.urls import path
from rest_framework import routers
from .views import *

router = routers.DefaultRouter()
router.register(r'users', UserViewSet)
router.register(r'pharmacies', PharmacyViewSet)
router.register(r'drugs', DrugsViewSet)
router.register(r'orders', OrderViewSet)
router.register(r'deliveries', DeliveryViewSet)
router.register(r'payments', PaymentViewSet)
router.register(r'activities', ActivityLogViewSet)

urlpatterns = router.urls

