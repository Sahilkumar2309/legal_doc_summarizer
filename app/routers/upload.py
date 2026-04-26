"""
app/routers/upload.py
Upload endpoint: receives file, extracts text, ingests to vector DB, returns summary + details
"""

from fastapi import APIRouter, UploadFile, File, HTTPException
from typing import Dict, Any
from app.services.extract_text import extract_text_from_file
from app.services.summarizer import generate_summary
from app.services.extract_details import extract_important_details
from app.services.ingest_document import ingest_document

router = APIRouter()


@router.post("/upload")
async def upload_document(file: UploadFile = File(...)) -> Dict[str, Any]:
    """
    Upload and process a legal document.
    Returns summary, extracted details, and doc_id for RAG queries.
    """
    if not file.filename:
        raise HTTPException(status_code=400, detail="Filename is required")
    
    # 1. extract text
    try:
        text = extract_text_from_file(file)
        if not text or len(text.strip()) < 20:
            raise HTTPException(
                status_code=400, 
                detail="Document appears to be empty or contains no readable text. Please check the file format."
            )
    except HTTPException:
        raise
    except Exception as e:
        error_msg = str(e)
        raise HTTPException(
            status_code=400, 
            detail=f"Failed to extract text from document: {error_msg}. Please ensure the file is a valid PDF, DOCX, image, or text file."
        )

    # 2. generate summary (non-blocking - if it fails, continue without summary)
    summary = ""
    try:
        summary = generate_summary(text)
        if not summary or summary.strip() == "AI could not generate a response.":
            summary = "Summary generation unavailable. Please ensure Ollama is running with the 'mistral' model."
    except Exception as e:
        print(f"[WARNING] Summary generation failed: {e}")
        summary = "Summary generation unavailable. Please ensure Ollama is running."

    # 3. extract details
    try:
        details = extract_important_details(text)
    except Exception as e:
        print(f"[WARNING] Details extraction failed: {e}")
        details = {}

    # 4. ingest to vector DB (create doc_id from filename or uuid)
    try:
        doc_id = file.filename or None
        ingest_result = ingest_document(text=text, doc_id=doc_id)

        if ingest_result.get("status") != "success":
            error_msg = ingest_result.get("message", "Unknown error")
            raise HTTPException(
                status_code=500, 
                detail=f"Failed to process document for search: {error_msg}"
            )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to ingest document: {str(e)}"
        )

    return {
        "status": "success",
        "doc_id": ingest_result.get("doc_id"),
        "chunks_created": ingest_result.get("chunks_created"),
        "summary": summary,
        "details": details,
    }

