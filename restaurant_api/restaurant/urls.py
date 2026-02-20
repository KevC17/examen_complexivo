from django.urls import path
from rest_framework.routers import DefaultRouter
from .views import TableViewSet, OrderViewSet
from .menu_views import menu_list_create, menu_detail
from .order_events_views import order_events_list_create, order_events_detail

router = DefaultRouter()
router.register(r"tables", TableViewSet, basename="tables")
router.register(r"orders", OrderViewSet, basename="orders")

urlpatterns = [
    # Mongo
    path("menu/", menu_list_create),
    path("menu//", menu_detail),
    path("order-events/", order_events_list_create),
    path("order-events//", order_events_detail),
]

urlpatterns += router.urls