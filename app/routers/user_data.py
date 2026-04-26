"""
User data router - documents, chat history
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

from app.database import get_db
from app.models import User, Document, ChatSession, ChatMessage
from app.routers.auth import get_current_user

router = APIRouter()


# Pydantic models
class DocumentResponse(BaseModel):
    id: int
    filename: str
    doc_id: Optional[str]
    summary: Optional[str]
    details: Optional[dict]
    chunks_created: int
    created_at: datetime

    class Config:
        from_attributes = True


class ChatMessageResponse(BaseModel):
    id: int
    content: str
    is_user: bool
    used_clauses: Optional[List[str]]
    created_at: datetime

    class Config:
        from_attributes = True


class ChatSessionResponse(BaseModel):
    id: int
    document_id: int
    document_filename: str
    created_at: datetime
    updated_at: datetime
    message_count: int

    class Config:
        from_attributes = True


class SaveDocumentRequest(BaseModel):
    filename: str
    doc_id: str
    summary: str
    details: dict
    chunks_created: int


class SaveMessageRequest(BaseModel):
    document_id: int
    content: str
    is_user: bool
    used_clauses: Optional[List[str]] = None


# Endpoints
@router.get("/documents", response_model=List[DocumentResponse])
def get_user_documents(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all documents for current user"""
    documents = db.query(Document).filter(
        Document.user_id == current_user.id
    ).order_by(Document.created_at.desc()).all()
    return documents


@router.get("/documents/{doc_id}", response_model=DocumentResponse)
def get_document(
    doc_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get specific document"""
    document = db.query(Document).filter(
        Document.id == doc_id,
        Document.user_id == current_user.id
    ).first()
    
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    return document


@router.post("/documents", response_model=DocumentResponse)
def save_document(
    request: SaveDocumentRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Save a new document"""
    document = Document(
        user_id=current_user.id,
        filename=request.filename,
        doc_id=request.doc_id,
        summary=request.summary,
        details=request.details,
        chunks_created=request.chunks_created
    )
    db.add(document)
    db.commit()
    db.refresh(document)
    return document


@router.delete("/documents/{doc_id}")
def delete_document(
    doc_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a document"""
    document = db.query(Document).filter(
        Document.id == doc_id,
        Document.user_id == current_user.id
    ).first()
    
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    db.delete(document)
    db.commit()
    return {"message": "Document deleted"}


@router.get("/chats", response_model=List[ChatSessionResponse])
def get_user_chats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all chat sessions for current user"""
    sessions = db.query(ChatSession).filter(
        ChatSession.user_id == current_user.id
    ).order_by(ChatSession.updated_at.desc()).all()
    
    result = []
    for session in sessions:
        result.append({
            "id": session.id,
            "document_id": session.document_id,
            "document_filename": session.document.filename,
            "created_at": session.created_at,
            "updated_at": session.updated_at,
            "message_count": len(session.messages)
        })
    return result


@router.get("/chats/{document_id}/messages", response_model=List[ChatMessageResponse])
def get_chat_messages(
    document_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get chat messages for a document"""
    # Verify document belongs to user
    document = db.query(Document).filter(
        Document.id == document_id,
        Document.user_id == current_user.id
    ).first()
    
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Get or create chat session
    session = db.query(ChatSession).filter(
        ChatSession.document_id == document_id,
        ChatSession.user_id == current_user.id
    ).first()
    
    if not session:
        return []
    
    messages = db.query(ChatMessage).filter(
        ChatMessage.session_id == session.id
    ).order_by(ChatMessage.created_at.asc()).all()
    
    return [
        {
            "id": m.id,
            "content": m.content,
            "is_user": bool(m.is_user),
            "used_clauses": m.used_clauses,
            "created_at": m.created_at
        }
        for m in messages
    ]


@router.post("/chats/message", response_model=ChatMessageResponse)
def save_chat_message(
    request: SaveMessageRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Save a chat message"""
    # Verify document belongs to user
    document = db.query(Document).filter(
        Document.id == request.document_id,
        Document.user_id == current_user.id
    ).first()
    
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Get or create chat session
    session = db.query(ChatSession).filter(
        ChatSession.document_id == request.document_id,
        ChatSession.user_id == current_user.id
    ).first()
    
    if not session:
        session = ChatSession(
            user_id=current_user.id,
            document_id=request.document_id
        )
        db.add(session)
        db.commit()
        db.refresh(session)
    else:
        session.updated_at = datetime.utcnow()
        db.commit()
    
    # Create message
    message = ChatMessage(
        session_id=session.id,
        content=request.content,
        is_user=1 if request.is_user else 0,
        used_clauses=request.used_clauses
    )
    db.add(message)
    db.commit()
    db.refresh(message)
    
    return {
        "id": message.id,
        "content": message.content,
        "is_user": bool(message.is_user),
        "used_clauses": message.used_clauses,
        "created_at": message.created_at
    }


@router.get("/history")
def get_user_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get complete user history - documents and recent chats"""
    documents = db.query(Document).filter(
        Document.user_id == current_user.id
    ).order_by(Document.created_at.desc()).limit(10).all()
    
    recent_chats = db.query(ChatSession).filter(
        ChatSession.user_id == current_user.id
    ).order_by(ChatSession.updated_at.desc()).limit(5).all()
    
    return {
        "documents": [
            {
                "id": d.id,
                "filename": d.filename,
                "summary": d.summary[:200] + "..." if d.summary and len(d.summary) > 200 else d.summary,
                "created_at": d.created_at.isoformat()
            }
            for d in documents
        ],
        "recent_chats": [
            {
                "id": s.id,
                "document_id": s.document_id,
                "document_filename": s.document.filename,
                "message_count": len(s.messages),
                "updated_at": s.updated_at.isoformat()
            }
            for s in recent_chats
        ]
    }

