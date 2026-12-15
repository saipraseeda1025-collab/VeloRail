import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import './react-shell.css';

const PAGES = {
  '/': 'index.html',
  '/index.html': 'index.html',
  '/pages/search.html': 'pages/search.html',
  '/pages/login.html': 'pages/login.html',
  '/pages/register.html': 'pages/register.html',
  '/pages/forgot-password.html': 'pages/forgot-password.html',
  '/pages/individual-booking.html': 'pages/individual-booking.html',
  '/pages/group-booking.html': 'pages/group-booking.html',
  '/pages/my-bookings.html': 'pages/my-bookings.html',
  '/pages/profile.html': 'pages/profile.html',
  '/pages/seat-exchange.html': 'pages/seat-exchange.html',
  '/pages/ticket.html': 'pages/ticket.html',
  '/pages/admin/admin-login.html': 'pages/admin/admin-login.html',
  '/pages/admin/admin-register.html': 'pages/admin/admin-register.html',
  '/pages/admin/admin-dashboard.html': 'pages/admin/admin-dashboard.html',
  '/pages/admin/booking-management.html': 'pages/admin/booking-management.html',
  '/pages/admin/reports.html': 'pages/admin/reports.html',
  '/pages/admin/schedule-management.html': 'pages/admin/schedule-management.html',
  '/pages/admin/train-management.html': 'pages/admin/train-management.html',
  '/pages/admin/user-management.html': 'pages/admin/user-management.html'
};

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://velorail-backend.onrender.com/api';
window.API_BASE_URL = API_BASE_URL;
async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  });
  const raw = await response.text();
  let data = null;
  try { data = raw ? JSON.parse(raw) : null; } catch { data = raw; }
  if (!response.ok) {
    const message = typeof data === 'string' ? data : data?.message || data?.error || JSON.stringify(data) || `Request failed (${response.status})`;
    throw new Error(`HTTP ${response.status}: ${message}`);
  }
  return data;
}
window.apiRequest = apiRequest;
window.apiGet = (url) => apiRequest(url, { method: 'GET' });
window.apiPost = (url, body) => apiRequest(url, { method: 'POST', body: JSON.stringify(body) });
window.apiPut = (url, body) => apiRequest(url, { method: 'PUT', body: JSON.stringify(body) });
window.apiDelete = (url) => apiRequest(url, { method: 'DELETE' });

function LegacyPage() {
  const location = useLocation();
  const [markup, setMarkup] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const relativePage = PAGES[location.pathname] || 'index.html';
    const pageUrl = `/legacy/${relativePage}`;
    const addedLinks = [];
    const host = document.getElementById('legacy-page');
    setMarkup('');
    setError('');

    (async () => {
      try {
        const response = await fetch(pageUrl);
        if (!response.ok) throw new Error(`Could not load ${relativePage} (${response.status})`);
        const html = await response.text();
        const doc = new DOMParser().parseFromString(html, 'text/html');
        document.title = doc.title || 'VeloRail';

        for (const link of doc.querySelectorAll('link[rel="stylesheet"]')) {
          const href = new URL(link.getAttribute('href'), new URL(pageUrl, window.location.origin)).pathname;
          const css = document.createElement('link');
          css.rel = 'stylesheet'; css.href = href; css.dataset.velorailStyle = 'true';
          document.head.appendChild(css); addedLinks.push(css);
        }

        const body = doc.body;
        const scripts = [...body.querySelectorAll('script')];
        scripts.forEach(s => s.remove());
        if (cancelled) return;
        setMarkup(body.innerHTML);

        // Wait for React to commit the legacy markup before attaching its original page behavior.
        requestAnimationFrame(async () => {
          for (const oldScript of scripts) {
            if (cancelled) break;
            const src = oldScript.getAttribute('src');
            if (src) {
              const scriptUrl = new URL(src, new URL(pageUrl, window.location.origin));
              // The shared API helper is provided by this React entry point.
              if (scriptUrl.pathname.endsWith('/api.js')) continue;
              if (scriptUrl.origin !== window.location.origin) {
                await new Promise((resolve, reject) => {
                  const tag = document.createElement('script'); tag.src = scriptUrl.href; tag.onload = resolve; tag.onerror = reject; document.body.appendChild(tag);
                });
              } else {
                const jsResponse = await fetch(scriptUrl.pathname + scriptUrl.search);
                if (!jsResponse.ok) throw new Error(`Could not load script ${scriptUrl.pathname}`);
                const source = await jsResponse.text();
                const tag = document.createElement('script');
                tag.textContent = `(function(){\n${source}\n}).call(window);`;
                document.body.appendChild(tag); tag.remove();
              }
            } else if (oldScript.textContent.trim()) {
              const tag = document.createElement('script'); tag.textContent = `(function(){${oldScript.textContent}\n}).call(window);`;
              document.body.appendChild(tag); tag.remove();
            }
          }
          if (!cancelled) document.dispatchEvent(new Event('DOMContentLoaded', { bubbles: true }));
        });
      } catch (e) {
        if (!cancelled) setError(e.message || 'Unable to load this page.');
      }
    })();

    return () => {
      cancelled = true;
      addedLinks.forEach(link => link.remove());
    };
  }, [location.pathname, location.search]);

  return <main id="legacy-page" className="legacy-page">
    {error ? <section className="migration-error"><h2>Unable to open this VeloRail page</h2><p>{error}</p><a href="/">Return to home</a></section> : null}
    <div dangerouslySetInnerHTML={{ __html: markup }} />
  </main>;
}

function ReactApp() {
  return <BrowserRouter><Routes><Route path="*" element={<LegacyPage />} /></Routes></BrowserRouter>;
}

createRoot(document.getElementById('root')).render(<ReactApp />);
