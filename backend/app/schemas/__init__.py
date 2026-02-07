from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime
from decimal import Decimal


# Token schemas
class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None
    company_id: Optional[int] = None


# Company schemas
class CompanyBase(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None


class CompanyCreate(CompanyBase):
    pass


class CompanyUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    status: Optional[str] = None


class CompanyResponse(CompanyBase):
    id: int
    status: str
    created_at: datetime
    
    class Config:
        from_attributes = True


# User schemas
class UserBase(BaseModel):
    name: str
    email: EmailStr
    role: str


class UserCreate(UserBase):
    password: str
    company_id: Optional[int] = None


class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    role: Optional[str] = None
    status: Optional[str] = None
    password: Optional[str] = None


class UserResponse(UserBase):
    id: int
    company_id: Optional[int]
    status: str
    created_at: datetime
    
    class Config:
        from_attributes = True


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


# Client schemas
class ClientBase(BaseModel):
    name: str
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    address: Optional[str] = None
    notes: Optional[str] = None


class ClientCreate(ClientBase):
    pass


class ClientUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    address: Optional[str] = None
    notes: Optional[str] = None


class ClientResponse(ClientBase):
    id: int
    company_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True


# Budget schemas
class BudgetBase(BaseModel):
    client_id: int
    description: Optional[str] = None
    estimated_value: Optional[Decimal] = None
    status: Optional[str] = "draft"
    scheduled_date: Optional[datetime] = None


class BudgetCreate(BudgetBase):
    pass


class BudgetUpdate(BaseModel):
    client_id: Optional[int] = None
    description: Optional[str] = None
    estimated_value: Optional[Decimal] = None
    status: Optional[str] = None
    scheduled_date: Optional[datetime] = None


class BudgetResponse(BudgetBase):
    id: int
    company_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True


# Work Order schemas
class WorkOrderBase(BaseModel):
    client_id: int
    budget_id: Optional[int] = None
    description: Optional[str] = None
    status: Optional[str] = "pending"
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    total_value: Optional[Decimal] = None


class WorkOrderCreate(WorkOrderBase):
    pass


class WorkOrderUpdate(BaseModel):
    client_id: Optional[int] = None
    budget_id: Optional[int] = None
    description: Optional[str] = None
    status: Optional[str] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    total_value: Optional[Decimal] = None


class WorkOrderResponse(WorkOrderBase):
    id: int
    company_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True


# Payment schemas
class PaymentBase(BaseModel):
    work_order_id: int
    amount: Decimal
    method: Optional[str] = None


class PaymentCreate(PaymentBase):
    pass


class PaymentUpdate(BaseModel):
    amount: Optional[Decimal] = None
    method: Optional[str] = None


class PaymentResponse(PaymentBase):
    id: int
    company_id: int
    paid_at: datetime
    
    class Config:
        from_attributes = True


# Service schemas
class ServiceBase(BaseModel):
    name: str
    description: Optional[str] = None
    base_price: Optional[Decimal] = None


class ServiceCreate(ServiceBase):
    pass


class ServiceUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    base_price: Optional[Decimal] = None


class ServiceResponse(ServiceBase):
    id: int
    company_id: int
    
    class Config:
        from_attributes = True


# Portfolio schemas
class PortfolioBase(BaseModel):
    title: str
    description: Optional[str] = None
    image_url: Optional[str] = None


class PortfolioCreate(PortfolioBase):
    pass


class PortfolioUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None


class PortfolioResponse(PortfolioBase):
    id: int
    company_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True
