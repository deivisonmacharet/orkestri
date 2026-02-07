from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models import WorkOrder, User, UserRole
from app.schemas import WorkOrderCreate, WorkOrderUpdate, WorkOrderResponse

router = APIRouter(prefix="/api/work-orders", tags=["Work Orders"])


@router.get("", response_model=List[WorkOrderResponse])
async def list_work_orders(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List work orders"""
    query = select(WorkOrder)
    
    if current_user.role != UserRole.PLATFORM_ADMIN:
        query = query.filter(WorkOrder.company_id == current_user.company_id)
    
    result = await db.execute(query)
    work_orders = result.scalars().all()
    return work_orders


@router.post("", response_model=WorkOrderResponse, status_code=status.HTTP_201_CREATED)
async def create_work_order(
    work_order_data: WorkOrderCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create new work order"""
    if current_user.role == UserRole.PLATFORM_ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Platform admin cannot create work orders directly"
        )
    
    new_work_order = WorkOrder(
        **work_order_data.model_dump(),
        company_id=current_user.company_id
    )
    
    db.add(new_work_order)
    await db.commit()
    await db.refresh(new_work_order)
    
    return new_work_order


@router.get("/{work_order_id}", response_model=WorkOrderResponse)
async def get_work_order(
    work_order_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get work order by ID"""
    result = await db.execute(select(WorkOrder).filter(WorkOrder.id == work_order_id))
    work_order = result.scalar_one_or_none()
    
    if not work_order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Work order not found"
        )
    
    if current_user.role != UserRole.PLATFORM_ADMIN and work_order.company_id != current_user.company_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    return work_order


@router.put("/{work_order_id}", response_model=WorkOrderResponse)
async def update_work_order(
    work_order_id: int,
    work_order_data: WorkOrderUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update work order"""
    result = await db.execute(select(WorkOrder).filter(WorkOrder.id == work_order_id))
    work_order = result.scalar_one_or_none()
    
    if not work_order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Work order not found"
        )
    
    if current_user.role != UserRole.PLATFORM_ADMIN and work_order.company_id != current_user.company_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    update_data = work_order_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(work_order, field, value)
    
    await db.commit()
    await db.refresh(work_order)
    
    return work_order


@router.delete("/{work_order_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_work_order(
    work_order_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete work order"""
    result = await db.execute(select(WorkOrder).filter(WorkOrder.id == work_order_id))
    work_order = result.scalar_one_or_none()
    
    if not work_order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Work order not found"
        )
    
    if current_user.role != UserRole.PLATFORM_ADMIN and work_order.company_id != current_user.company_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
    
    await db.delete(work_order)
    await db.commit()
