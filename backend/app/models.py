from datetime import datetime, timezone
from sqlalchemy import String, Integer, Float, Boolean, Text, DateTime, ForeignKey, JSON, Table, Column
from sqlalchemy.orm import Mapped, mapped_column, relationship
from .database import Base
def now(): return datetime.now(timezone.utc)
product_collections=Table("product_collections",Base.metadata,Column("product_id",ForeignKey("products.id",ondelete="CASCADE"),primary_key=True),Column("collection_id",ForeignKey("collections.id",ondelete="CASCADE"),primary_key=True))
class Collection(Base):
    __tablename__="collections"
    id:Mapped[int]=mapped_column(primary_key=True); slug:Mapped[str]=mapped_column(String(120),unique=True,index=True)
    name:Mapped[str]=mapped_column(String(160)); description:Mapped[str]=mapped_column(Text,default="")
    banner:Mapped[str]=mapped_column(String(300),default=""); in_nav:Mapped[bool]=mapped_column(Boolean,default=True)
    sort_order:Mapped[int]=mapped_column(Integer,default=0); hue:Mapped[int]=mapped_column(Integer,default=140)
    products=relationship("Product",secondary=product_collections,back_populates="collections")
class Brand(Base):
    __tablename__="brands"
    id:Mapped[int]=mapped_column(primary_key=True); slug:Mapped[str]=mapped_column(String(120),unique=True)
    name:Mapped[str]=mapped_column(String(160)); description:Mapped[str]=mapped_column(Text,default=""); logo:Mapped[str]=mapped_column(String(300),default=""); hue:Mapped[int]=mapped_column(Integer,default=140)
class Product(Base):
    __tablename__="products"
    id:Mapped[int]=mapped_column(primary_key=True); slug:Mapped[str]=mapped_column(String(180),unique=True,index=True)
    title:Mapped[str]=mapped_column(String(240)); category_slug:Mapped[str]=mapped_column(String(120),index=True)
    vendor:Mapped[str]=mapped_column(String(160),index=True); brand:Mapped[str]=mapped_column(String(160),default="")
    price:Mapped[float]=mapped_column(Float); compare_at_price:Mapped[float|None]=mapped_column(Float,nullable=True)
    sku:Mapped[str]=mapped_column(String(80),unique=True); stock:Mapped[int]=mapped_column(Integer,default=50)
    tags:Mapped[list]=mapped_column(JSON,default=list); flags:Mapped[list]=mapped_column(JSON,default=list)
    rating:Mapped[float]=mapped_column(Float,default=0); reviews_count:Mapped[int]=mapped_column(Integer,default=0)
    size_label:Mapped[str]=mapped_column(String(80),default=""); group_key:Mapped[str|None]=mapped_column(String(120),nullable=True,index=True)
    is_new:Mapped[bool]=mapped_column(Boolean,default=False); is_combo:Mapped[bool]=mapped_column(Boolean,default=False)
    image:Mapped[str]=mapped_column(String(300),default=""); images:Mapped[list]=mapped_column(JSON,default=list)
    hue:Mapped[int]=mapped_column(Integer,default=140); sales:Mapped[int]=mapped_column(Integer,default=0)
    featured:Mapped[int]=mapped_column(Integer,default=0); short_description:Mapped[str]=mapped_column(Text,default="")
    description:Mapped[str]=mapped_column(Text,default=""); benefits:Mapped[list]=mapped_column(JSON,default=list)
    specs:Mapped[dict]=mapped_column(JSON,default=dict); active:Mapped[bool]=mapped_column(Boolean,default=True)
    created_at:Mapped[datetime]=mapped_column(DateTime(timezone=True),default=now)
    collections=relationship("Collection",secondary=product_collections,back_populates="products")
class Review(Base):
    __tablename__="reviews"
    id:Mapped[int]=mapped_column(primary_key=True); product_id:Mapped[int]=mapped_column(ForeignKey("products.id",ondelete="CASCADE"),index=True)
    name:Mapped[str]=mapped_column(String(160)); rating:Mapped[int]=mapped_column(Integer); title:Mapped[str]=mapped_column(String(240),default="")
    body:Mapped[str]=mapped_column(Text,default=""); phone:Mapped[str]=mapped_column(String(40),default="")
    verified:Mapped[bool]=mapped_column(Boolean,default=True); approved:Mapped[bool]=mapped_column(Boolean,default=True)
    helpful_yes:Mapped[int]=mapped_column(Integer,default=0); helpful_no:Mapped[int]=mapped_column(Integer,default=0)
    created_at:Mapped[datetime]=mapped_column(DateTime(timezone=True),default=now)
class Customer(Base):
    __tablename__="customers"
    id:Mapped[int]=mapped_column(primary_key=True); phone:Mapped[str]=mapped_column(String(40),unique=True,nullable=True)
    email:Mapped[str|None]=mapped_column(String(200),unique=True,nullable=True); name:Mapped[str]=mapped_column(String(160),default="")
    password_hash:Mapped[str|None]=mapped_column(String(300),nullable=True); role:Mapped[str]=mapped_column(String(30),default="customer")
    created_at:Mapped[datetime]=mapped_column(DateTime(timezone=True),default=now)
class OtpCode(Base):
    __tablename__="otp_codes"
    id:Mapped[int]=mapped_column(primary_key=True); phone:Mapped[str]=mapped_column(String(40),index=True)
    code_hash:Mapped[str]=mapped_column(String(128)); expires_at:Mapped[datetime]=mapped_column(DateTime(timezone=True))
    attempts:Mapped[int]=mapped_column(Integer,default=0); used:Mapped[bool]=mapped_column(Boolean,default=False)
class Address(Base):
    __tablename__="addresses"
    id:Mapped[int]=mapped_column(primary_key=True); customer_id:Mapped[int]=mapped_column(ForeignKey("customers.id"),index=True)
    label:Mapped[str]=mapped_column(String(80),default="Home"); name:Mapped[str]=mapped_column(String(160),default="")
    phone:Mapped[str]=mapped_column(String(40),default=""); address:Mapped[str]=mapped_column(Text); district:Mapped[str]=mapped_column(String(100),default="Dhaka")
class WishlistItem(Base):
    __tablename__="wishlist_items"
    id:Mapped[int]=mapped_column(primary_key=True); customer_id:Mapped[int]=mapped_column(ForeignKey("customers.id"),index=True)
    product_slug:Mapped[str]=mapped_column(String(180))
class Coupon(Base):
    __tablename__="coupons"
    id:Mapped[int]=mapped_column(primary_key=True); code:Mapped[str]=mapped_column(String(60),unique=True)
    kind:Mapped[str]=mapped_column(String(30),default="percent"); value:Mapped[float]=mapped_column(Float,default=10)
    min_subtotal:Mapped[float]=mapped_column(Float,default=0); active:Mapped[bool]=mapped_column(Boolean,default=True)
    description:Mapped[str]=mapped_column(Text,default="")
class Order(Base):
    __tablename__="orders"
    id:Mapped[int]=mapped_column(primary_key=True); order_number:Mapped[str]=mapped_column(String(60),unique=True,index=True)
    customer_id:Mapped[int|None]=mapped_column(ForeignKey("customers.id"),nullable=True)
    name:Mapped[str]=mapped_column(String(160)); mobile:Mapped[str]=mapped_column(String(40),index=True)
    address:Mapped[str]=mapped_column(Text); district:Mapped[str]=mapped_column(String(100)); note:Mapped[str]=mapped_column(Text,default="")
    items:Mapped[list]=mapped_column(JSON,default=list); subtotal:Mapped[float]=mapped_column(Float); shipping:Mapped[float]=mapped_column(Float)
    coupon_discount:Mapped[float]=mapped_column(Float,default=0); prepaid_discount:Mapped[float]=mapped_column(Float,default=0)
    total:Mapped[float]=mapped_column(Float); coupon:Mapped[str]=mapped_column(String(60),default="")
    payment_method:Mapped[str]=mapped_column(String(30)); payment_status:Mapped[str]=mapped_column(String(40),default="pending")
    status:Mapped[str]=mapped_column(String(40),default="confirmed"); bkash_trxid:Mapped[str]=mapped_column(String(80),default="")
    payment:Mapped[dict]=mapped_column(JSON,default=dict); created_at:Mapped[datetime]=mapped_column(DateTime(timezone=True),default=now)
class Setting(Base):
    __tablename__="settings"
    id:Mapped[int]=mapped_column(primary_key=True); key:Mapped[str]=mapped_column(String(160),unique=True)
    value:Mapped[str]=mapped_column(Text); group:Mapped[str]=mapped_column(String(80)); is_secret:Mapped[bool]=mapped_column(Boolean,default=False)
    label:Mapped[str]=mapped_column(String(240)); type:Mapped[str]=mapped_column(String(40),default="string")
    options:Mapped[list|None]=mapped_column(JSON,nullable=True); help_text:Mapped[str|None]=mapped_column(Text,nullable=True)
    sort_order:Mapped[int]=mapped_column(Integer,default=0)
class Content(Base):
    """hero/story/certification/lab_report/blog/job/page — kind + JSON data, common fields first-class."""
    __tablename__="content"
    id:Mapped[int]=mapped_column(primary_key=True); kind:Mapped[str]=mapped_column(String(40),index=True)
    slug:Mapped[str]=mapped_column(String(180),index=True); title:Mapped[str]=mapped_column(String(300))
    body:Mapped[str]=mapped_column(Text,default=""); data:Mapped[dict]=mapped_column(JSON,default=dict)
    sort_order:Mapped[int]=mapped_column(Integer,default=0); active:Mapped[bool]=mapped_column(Boolean,default=True)
    created_at:Mapped[datetime]=mapped_column(DateTime(timezone=True),default=now)
class Lead(Base):
    __tablename__="leads"
    id:Mapped[int]=mapped_column(primary_key=True); kind:Mapped[str]=mapped_column(String(40),index=True)
    data:Mapped[dict]=mapped_column(JSON,default=dict); status:Mapped[str]=mapped_column(String(40),default="new")
    created_at:Mapped[datetime]=mapped_column(DateTime(timezone=True),default=now)
