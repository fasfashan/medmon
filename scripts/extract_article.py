"""
Extract full article text from a URL using newspaper3k.
Handles Google News RSS URLs by decoding them first.
Usage: python extract_article.py <url>
Output: JSON { "title", "text", "authors", "publish_date", "top_image", "source_url" }
"""

import sys
import json
import warnings
import os

# Suppress all warnings from libraries
warnings.filterwarnings("ignore")
os.environ["PYTHONWARNINGS"] = "ignore"

from newspaper import Article

def resolve_url(url):
    """Resolve Google News RSS URLs to actual article URLs."""
    if "news.google.com" in url:
        try:
            from googlenewsdecoder import new_decoderv1
            result = new_decoderv1(url, interval=5)
            if result and result.get("status") and result.get("decoded_url"):
                return result["decoded_url"]
        except Exception:
            pass
    return url

def extract(url):
    try:
        actual_url = resolve_url(url)

        article = Article(actual_url, language="id")
        article.download()
        article.parse()

        return {
            "title": article.title or "",
            "text": article.text or "",
            "authors": article.authors or [],
            "publish_date": str(article.publish_date) if article.publish_date else None,
            "top_image": article.top_image or "",
            "source_url": actual_url,
        }
    except Exception as e:
        return {"error": str(e)}

if __name__ == "__main__":
    # Redirect stderr to suppress library noise when called from Node
    sys.stderr = open(os.devnull, "w")

    if len(sys.argv) >= 2 and sys.argv[1] == "--batch":
        # Batch mode: read JSON array of URLs from stdin, process in parallel
        from concurrent.futures import ThreadPoolExecutor

        urls = json.loads(sys.stdin.read())

        def get_snippet(url):
            result = extract(url)
            text = result.get("text", "")
            return {"url": url, "snippet": text[:250] if text else ""}

        with ThreadPoolExecutor(max_workers=5) as executor:
            results = list(executor.map(get_snippet, urls))

        print(json.dumps(results, ensure_ascii=False))
    elif len(sys.argv) < 2:
        print(json.dumps({"error": "URL argument required"}))
        sys.exit(1)
    else:
        result = extract(sys.argv[1])
        print(json.dumps(result, ensure_ascii=False))
