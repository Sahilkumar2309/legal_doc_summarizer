"""
Simple test script to verify the upload endpoint is working.
Run this from the project root directory.
"""
import requests
import sys
import os

API_URL = "http://127.0.0.1:8000/api/upload"

def test_upload(file_path):
    """Test uploading a file to the backend"""
    
    if not os.path.exists(file_path):
        print(f"❌ Error: File not found: {file_path}")
        return False
    
    print(f"📄 Testing upload with: {file_path}")
    print(f"🔗 Endpoint: {API_URL}")
    
    try:
        with open(file_path, 'rb') as f:
            files = {'file': (os.path.basename(file_path), f, 'application/octet-stream')}
            response = requests.post(API_URL, files=files, timeout=60)
        
        print(f"\n📊 Response Status: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print("✅ Upload successful!")
            print(f"   - Doc ID: {data.get('doc_id')}")
            print(f"   - Chunks created: {data.get('chunks_created')}")
            print(f"   - Summary length: {len(data.get('summary', ''))} chars")
            print(f"   - Details keys: {list(data.get('details', {}).keys())}")
            return True
        else:
            print(f"❌ Upload failed!")
            print(f"   Error: {response.text}")
            return False
            
    except requests.exceptions.ConnectionError:
        print("❌ Error: Cannot connect to backend.")
        print("   Make sure the backend is running: uvicorn app.main:app --reload")
        return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python test_upload.py <path_to_file>")
        print("\nExample:")
        print("  python test_upload.py sample.pdf")
        print("  python test_upload.py test_document.txt")
        sys.exit(1)
    
    file_path = sys.argv[1]
    success = test_upload(file_path)
    sys.exit(0 if success else 1)
