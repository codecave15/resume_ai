import pdfplumber
import PyPDF2
import os

def extract_text(pdf_path):
    """
    Extracts text from a PDF file using pdfplumber,
    falling back to PyPDF2 if pdfplumber fails or returns empty text.
    """
    text = ""
    if not os.path.exists(pdf_path):
        return ""

    # Attempt extraction with pdfplumber
    try:
        with pdfplumber.open(pdf_path) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
    except Exception as e:
        print(f"pdfplumber failed to extract text: {e}")

    # Fallback to PyPDF2 if text is empty
    if not text.strip():
        try:
            print("Attempting fallback text extraction with PyPDF2...")
            with open(pdf_path, 'rb') as f:
                reader = PyPDF2.PdfReader(f)
                for page in reader.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + "\n"
        except Exception as e:
            print(f"PyPDF2 failed to extract text: {e}")

    return text.strip()
