"""
Poridhi Course Video & Content Scraper Architecture
---------------------------------------------------
This script explains and demonstrates how modern authenticated web scraping
and streaming video extraction works for educational platforms.

NOTE ON TECHNICAL & LEGAL FEASIBILITY:
1. Video Hosting Architecture: Platforms like Poridhi store protected videos behind
   authenticated session tokens (Signed AWS S3/CloudFront URLs, Cloudflare Stream, Vimeo/Mux,
   or HLS .m3u8 playlists).
2. Public scrapers without an active authenticated session cookie (e.g. `connect.sid` or `access_token`)
   cannot fetch video streams because requests return 401 Unauthorized / 403 Forbidden.
3. If you have valid login credentials/session cookies, the script below demonstrates how to
   extract authorized course manifests and download HLS playlist chunks using `requests` and `ffmpeg`/`yt-dlp`.
"""

import os
import sys
import json
import requests
from urllib.parse import urljoin

class PoridhiCourseScraper:
    def __init__(self, session_cookie: str = None, bearer_token: str = None):
        self.base_url = "https://poridhi.io"
        self.session = requests.Session()
        self.session.headers.update({
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Accept": "application/json, text/plain, */*",
            "Referer": "https://poridhi.io/",
            "Origin": "https://poridhi.io"
        })
        
        if session_cookie:
            self.session.cookies.set("session_token", session_cookie)
        if bearer_token:
            self.session.headers.update({"Authorization": f"Bearer {bearer_token}"})

    def fetch_course_syllabus(self, course_slug: str = "ai-engineering-career-track"):
        """Fetch all course modules, lessons, and lab metadata from the API."""
        api_endpoint = f"{self.base_url}/api/v1/courses/{course_slug}"
        print(f"[*] Fetching course syllabus from: {api_endpoint}")
        
        try:
            response = self.session.get(api_endpoint, timeout=15)
            if response.status_code == 200:
                data = response.json()
                print("[+] Successfully fetched syllabus data.")
                return data
            else:
                print(f"[-] API returned status code: {response.status_code}")
                return None
        except Exception as e:
            print(f"[!] Error fetching syllabus: {e}")
            return None

    def extract_m3u8_stream(self, lesson_id: str):
        """
        Extracts authenticated HLS .m3u8 master playlist for a specific lesson.
        In modern video players, the client calls an authorized stream endpoint.
        """
        stream_url_endpoint = f"{self.base_url}/api/v1/lessons/{lesson_id}/stream-url"
        print(f"[*] Requesting signed stream URL for lesson {lesson_id}...")
        
        response = self.session.get(stream_url_endpoint)
        if response.status_code == 200:
            stream_data = response.json()
            m3u8_url = stream_data.get("m3u8_url")
            return m3u8_url
        else:
            print(f"[-] Unauthorized to stream lesson {lesson_id}. Please supply valid auth token.")
            return None

    def download_hls_stream(self, m3u8_url: str, output_filepath: str):
        """
        Downloads and muxes HLS .ts chunks into a clean .mp4 container using ffmpeg.
        Requires ffmpeg installed on the system.
        """
        print(f"[*] Downloading HLS stream to {output_filepath}...")
        # Command syntax for ffmpeg stream dump:
        # ffmpeg -headers "Referer: https://poridhi.io/" -i "m3u8_url" -c copy -bsf:a aac_adtstoasc output.mp4
        cmd = f'ffmpeg -headers "Referer: https://poridhi.io/" -i "{m3u8_url}" -c copy "{output_filepath}"'
        print(f"[CMD] {cmd}")
        # os.system(cmd)

if __name__ == "__main__":
    print("=" * 60)
    print("Poridhi Video & Syllabus Scraper Utility")
    print("=" * 60)
    
    # Example usage with session token:
    # scraper = PoridhiCourseScraper(bearer_token="YOUR_ACCESS_TOKEN_HERE")
    # syllabus = scraper.fetch_course_syllabus()
    print("[INFO] Run this script with your authorized JWT bearer token or session cookie.")
