from django.urls import path
from . import views

urlpatterns = [
	path('products/', views.products, name='products'),
	path('image/<str:category>/<int:item_id>/', views.product_image, name='product_image'),
] 