# Troubleshooting Document Upload Issues

## Common Issues and Solutions

### 1. **Missing Dependencies**

**Problem**: Import errors or missing libraries when running the backend.

**Solution**: Install all required dependencies:

```bash
# Activate your virtual environment first
pip install -r requirements.txt

# On Windows, if python-magic-bin fails, try:
pip install python-magic-bin

# On Linux/Mac, use:
pip install python-magic
```

**Required dependencies that might be missing:**
- `python-magic-bin` (Windows) or `python-magic` (Linux/Mac) - for MIME type detection
- `requests` - for Ollama API calls
- `sqlalchemy` - for database operations
- `pyjwt` - for JWT token handling
- `httpx` - for async HTTP requests

### 2. **Ollama Not Running**

**Problem**: Summary generation fails or returns empty string.

**Symptoms**: 
- Upload succeeds but summary is empty or shows "Summary generation unavailable"
- Backend logs show: `[Ollama ERROR]: Connection refused`

**Solution**:
```bash
# Check if Ollama is running
ollama list

# If not running, start Ollama service
ollama serve

# In another terminal, pull the model if not already available
ollama pull mistral

# Verify the model is available
ollama list
```

**Note**: The upload will still work even if Ollama is down - you just won't get a summary. The document will still be processed and stored in the vector database.

### 3. **File Format Not Supported**

**Problem**: Error message "Unsupported file format" or "Failed to extract text"

**Supported formats:**
- PDF (`.pdf`)
- Word documents (`.docx`)
- Text files (`.txt`)
- Images: PNG, JPG, JPEG, BMP, TIFF, GIF (requires OCR via Tesseract)

**Solution**:
- Ensure your file is one of the supported formats
- For images, ensure `pytesseract` and Tesseract OCR are installed:
  ```bash
  # Windows: Download and install Tesseract from:
  # https://github.com/UB-Mannheim/tesseract/wiki
  # Then set the path in your code or environment variable
  
  # Linux:
  sudo apt-get install tesseract-ocr
  
  # Mac:
  brew install tesseract
  ```

### 4. **Empty or Corrupted Files**

**Problem**: "Document appears to be empty" error

**Solution**:
- Ensure the file is not corrupted
- For PDFs, ensure they contain actual text (not just scanned images)
- For scanned PDFs, use OCR-enabled image extraction instead

### 5. **Backend Not Running or Wrong Port**

**Problem**: Frontend can't connect to backend

**Check**:
1. Backend is running: `uvicorn app.main:app --reload --host 0.0.0.0 --port 8000`
2. Frontend `.env` file has correct API URL: `VITE_API_URL=http://127.0.0.1:8000`
3. Check browser console for CORS or network errors

### 6. **Database Issues**

**Problem**: Database errors or tables not created

**Solution**:
```bash
# The database should be created automatically, but if not:
# Delete the existing database file
rm legal_docs.db  # Linux/Mac
del legal_docs.db  # Windows

# Restart the backend - it will recreate tables
uvicorn app.main:app --reload
```

### 7. **ChromaDB Issues**

**Problem**: Vector store errors or "Ingest failed"

**Solution**:
```bash
# If ChromaDB is corrupted, delete the chroma_db folder
rm -rf chroma_db  # Linux/Mac
rmdir /s chroma_db  # Windows

# Restart backend - it will recreate the vector store
```

### 8. **File Size Limits**

**Problem**: Large files fail to upload

**Current limit**: 10MB (enforced in frontend)

**Solution**: 
- Compress or split large documents
- For production, increase limits in both frontend and backend

## Testing the Upload Endpoint

You can test the upload endpoint directly using curl:

```bash
# Test with a PDF file
curl -X POST "http://127.0.0.1:8000/api/upload" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@/path/to/your/document.pdf"

# Test with authentication (if required)
curl -X POST "http://127.0.0.1:8000/api/upload" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "file=@/path/to/your/document.pdf"
```

## Debugging Steps

1. **Check Backend Logs**: Look for error messages in the terminal where you're running `uvicorn`
2. **Check Browser Console**: Open DevTools (F12) and check the Console and Network tabs
3. **Test Backend Directly**: Use curl or Postman to test the `/api/upload` endpoint
4. **Verify File**: Ensure the file you're uploading is valid and not corrupted
5. **Check Dependencies**: Run `pip list` and verify all packages from `requirements.txt` are installed

## Getting More Detailed Error Messages

The updated code now provides more detailed error messages. Check:
- Backend terminal output for Python exceptions
- Browser Network tab for HTTP error responses
- Browser Console for JavaScript errors

## Still Having Issues?

If you're still experiencing problems:

1. Check the exact error message in:
   - Browser console (F12 → Console tab)
   - Backend terminal output
   - Network tab (F12 → Network → find the upload request)

2. Verify your environment:
   ```bash
   python --version  # Should be 3.10+
   pip list | grep -E "(fastapi|sqlalchemy|chromadb|sentence-transformers)"
   ```

3. Test with a simple text file first to isolate the issue
