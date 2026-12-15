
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

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'https://velorail-backend.onrender.com/api';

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

  try {
    data = raw ? JSON.parse(raw) : null;
  } catch {
    data = raw;
  }

  if (!response.ok) {
    const message =
      typeof data === 'string'
        ? data
        : data?.message ||
          data?.error ||
          JSON.stringify(data) ||
          `Request failed (${response.status})`;

    throw new Error(`HTTP ${response.status}: ${message}`);
  }

  return data;
}

window.apiRequest = apiRequest;
window.apiGet = (url) => apiRequest(url, { method: 'GET' });
window.apiPost = (url, body) =>
  apiRequest(url, { method: 'POST', body: JSON.stringify(body) });
window.apiPut = (url, body) =>
  apiRequest(url, { method: 'PUT', body: JSON.stringify(body) });
window.apiDelete = (url) => apiRequest(url, { method: 'DELETE' });

function loadStylesheet(href) {
  return new Promise((resolve) => {
    const css = document.createElement('link');

    css.rel = 'stylesheet';
    css.href = href;
    css.dataset.velorailStyle = 'true';

    css.onload = () => resolve(css);

    // Continue if a stylesheet fails, rather than leaving the page stuck.
    css.onerror = () => {
      console.error('Failed to load stylesheet:', href);
      resolve(css);
    };

    document.head.appendChild(css);
  });
}

function LegacyPage() {
  const location = useLocation();

  const [markup, setMarkup] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const addedLinks = [];

    const relativePage = PAGES[location.pathname] || 'index.html';
    const pageUrl = `/legacy/${relativePage}`;

    setMarkup('');
    setError('');
    setLoading(true);

    async function loadPage() {
      try {
        const response = await fetch(pageUrl);

        if (!response.ok) {
          throw new Error(
            `Could not load ${relativePage} (${response.status})`
          );
        }

        const html = await response.text();

        const doc = new DOMParser().parseFromString(
          html,
          'text/html'
        );

        document.title = doc.title || 'VeloRail';

        // Load all page stylesheets before displaying the HTML.
        const stylesheetPromises = [
          ...doc.querySelectorAll('link[rel="stylesheet"]')
        ].map((link) => {
          const href = new URL(
            link.getAttribute('href'),
            new URL(pageUrl, window.location.origin)
          ).href;

          return loadStylesheet(href).then((css) => {
            addedLinks.push(css);
          });
        });

        await Promise.all(stylesheetPromises);

        if (cancelled) return;

        const scripts = [
          ...doc.body.querySelectorAll('script')
        ];

        scripts.forEach((script) => script.remove());

        // Display the page only after its CSS has loaded.
        setMarkup(doc.body.innerHTML);
        setLoading(false);

        // Execute original page scripts after React renders the markup.
        requestAnimationFrame(async () => {
          for (const oldScript of scripts) {
            if (cancelled) break;

            const src = oldScript.getAttribute('src');

            if (src) {
              const scriptUrl = new URL(
                src,
                new URL(pageUrl, window.location.origin)
              );

              // API functions are already provided by this React entry point.
              if (scriptUrl.pathname.endsWith('/api.js')) {
                continue;
              }

              if (scriptUrl.origin !== window.location.origin) {
                await new Promise((resolve) => {
                  const tag = document.createElement('script');

                  tag.src = scriptUrl.href;
                  tag.onload = resolve;
                  tag.onerror = () => {
                    console.error('Failed to load script:', scriptUrl.href);
                    resolve();
                  };

                  document.body.appendChild(tag);
                });
              } else {
                const jsResponse = await fetch(
                  scriptUrl.pathname + scriptUrl.search
                );

                if (!jsResponse.ok) {
                  throw new Error(
                    `Could not load script ${scriptUrl.pathname}`
                  );
                }

                const source = await jsResponse.text();

                const tag = document.createElement('script');

                tag.textContent =
                  `(function(){\n${source}\n}).call(window);`;

                document.body.appendChild(tag);
                tag.remove();
              }
            } else if (oldScript.textContent.trim()) {
              const tag = document.createElement('script');

              tag.textContent =
                `(function(){\n${oldScript.textContent}\n}).call(window);`;

              document.body.appendChild(tag);
              tag.remove();
            }
          }

          if (!cancelled) {
            document.dispatchEvent(
              new Event('DOMContentLoaded', { bubbles: true })
            );
          }
        });

      } catch (e) {
        if (!cancelled) {
          setError(e.message || 'Unable to load this page.');
          setLoading(false);
        }
      }
    }

    loadPage();

    return () => {
      cancelled = true;
      addedLinks.forEach((link) => link.remove());
    };
  }, [location.pathname, location.search]);

  return (
    <main id="legacy-page" className="legacy-page">
      {loading && (
        <div className="velorail-loading">
          <div className="velorail-spinner"></div>
          <h2>VeloRail</h2>
          <p>Loading your journey...</p>
        </div>
      )}

      {error && (
        <section className="migration-error">
          <h2>Unable to open this VeloRail page</h2>
          <p>{error}</p>
          <a href="/">Return to home</a>
        </section>
      )}

      {!loading && !error && (
        <div dangerouslySetInnerHTML={{ __html: markup }} />
      )}
    </main>
  );
}

function ReactApp() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="*" element={<LegacyPage />} />
      </Routes>
    </BrowserRouter>
  );
}

createRoot(document.getElementById('root')).render(<ReactApp />);
