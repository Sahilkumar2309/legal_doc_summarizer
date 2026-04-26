import pdfplumber
import docx
import pytesseract
from PIL import Image, UnidentifiedImageError
import io

# Try to import magic library (python-magic-bin on Windows, python-magic on Linux/Mac)
try:
    import magic
    HAS_MAGIC = True
except ImportError:
    HAS_MAGIC = False
    print("[WARNING] python-magic not available. File type detection will use filename extension only.")

def extract_text_from_pdf(file_bytes):
    try:
        with pdfplumber.open(file_bytes) as pdf:
            return "\n".join([page.extract_text() or "" for page in pdf.pages])
    except Exception:
        raise ValueError("Failed to read PDF file")

def extract_text_from_docx(file_bytes):
    try:
        doc = docx.Document(file_bytes)
        return "\n".join([p.text for p in doc.paragraphs])
    except Exception:
        raise ValueError("Failed to read DOCX file")

def extract_text_from_txt(file_bytes):
    try:
        return file_bytes.read().decode("utf-8", errors="ignore")
    except Exception:
        raise ValueError("Failed to read TXT file")

def extract_text_from_image(file_bytes):
    try:
        image = Image.open(file_bytes)
        return pytesseract.image_to_string(image)
    except UnidentifiedImageError:
        raise ValueError("Invalid image file")
    except Exception:
        raise ValueError("Failed to extract text via OCR")

def extract_text_from_file(upload_file):
    """
    Detect file type using BOTH:
    - MIME-Type sniffing (magic library)
    - filename extension 
    
    Extract text accordingly.
    """
    if not upload_file.filename:
        raise ValueError("Filename is required")

    filename = upload_file.filename.lower()
    
    # Read file content
    raw_bytes = upload_file.file.read()
    if not raw_bytes or len(raw_bytes) == 0:
        raise ValueError("File is empty")
    
    # Reset file pointer for potential re-reading
    upload_file.file.seek(0)
    
    file_bytes = io.BytesIO(raw_bytes)
    file_bytes.seek(0)

    mime_type = None
    if HAS_MAGIC:
        try:
            mime_type = magic.from_buffer(raw_bytes, mime=True)
        except Exception:
            mime_type = None

    if mime_type:
        # PDF
        if mime_type == "application/pdf":
            return extract_text_from_pdf(file_bytes)
        # DOCX
        if mime_type in ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"]:
            return extract_text_from_docx(file_bytes)
        # Plain text
        if mime_type.startswith("text/"):
            return extract_text_from_txt(io.BytesIO(raw_bytes))
        # Images
        if mime_type.startswith("image/"):
            return extract_text_from_image(io.BytesIO(raw_bytes))

    # Fallback to filename extension if MIME type detection failed
    if filename.endswith(".pdf"):
        file_bytes.seek(0)
        return extract_text_from_pdf(file_bytes)

    if filename.endswith(".docx"):
        file_bytes.seek(0)
        return extract_text_from_docx(file_bytes)

    if filename.endswith(".txt"):
        return extract_text_from_txt(io.BytesIO(raw_bytes))

    if filename.endswith((".png", ".jpg", ".jpeg", ".bmp", ".tiff", ".gif")):
        return extract_text_from_image(io.BytesIO(raw_bytes))

    raise ValueError(f"Unsupported file format: {filename}. Supported formats: PDF, DOCX, TXT, PNG, JPG, JPEG, BMP, TIFF")

