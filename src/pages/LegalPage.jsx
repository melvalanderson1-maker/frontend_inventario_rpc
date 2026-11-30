// src/pages/LegalPage.jsx
import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import PublicHeader from "../components/layout/PublicHeader";
import PublicFooter from "../components/layout/PublicFooter";
   import { LEGAL_DOCS, LEGAL_ORDER } from "../data/legalContent";
import "./LegalPage.css";

const openCookieSettings = () =>
  window.dispatchEvent(new Event("eco:open-cookie-settings"));

export default function LegalPage({ doc }) {
  const data = LEGAL_DOCS[doc];

  useEffect(() => {
    const prev = document.title;
    document.title = `${data.title} | GRUPO RPC`;
    return () => {
      document.title = prev;
    };
  }, [doc, data.title]);

  return (
    <div className="legal-page">
      <PublicHeader />

      <main>
        {/* ===== Cabecera azul ===== */}
        <section className="legal-hero">
          <div className="legal-container">
            <h1>{data.title}</h1>
            <p>{data.intro}</p>

          </div>
        </section>

        {/* ===== Pestañas entre documentos ===== */}
        <div className="legal-container legal-tabs-wrap">
          <nav className="legal-tabs" aria-label="Documentos legales">
            {LEGAL_ORDER.map((key) => (
              <Link
                key={key}
                to={LEGAL_DOCS[key].path}
                className={`legal-tab${key === doc ? " is-active" : ""}`}
                aria-current={key === doc ? "page" : undefined}
              >
                {LEGAL_DOCS[key].short}
              </Link>
            ))}
          </nav>
        </div>

        {/* ===== Contenido ===== */}
        <div className="legal-container legal-layout">
          <aside className="legal-toc" aria-label="Contenido de la página">
            <h2>Contenido</h2>
            <ol>
              {data.sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`}>{s.title}</a>
                </li>
              ))}
            </ol>
          </aside>

          <article className="legal-article">
            {data.sections.map((s, i) => (
              <section className="legal-section" id={s.id} key={s.id}>
                <h2>
                  <span className="legal-num">{i + 1}</span>
                  {s.title}
                </h2>

                {s.text && s.text.map((t, k) => <p key={`t${k}`}>{t}</p>)}

                {s.list && (
                  <ul>
                    {s.list.map((li) => (
                      <li key={li}>{li}</li>
                    ))}
                  </ul>
                )}

                {s.after && s.after.map((t, k) => <p key={`a${k}`}>{t}</p>)}

                {s.table && (
                  <div className="legal-table-wrap" tabIndex={0}>
                    <table>
                      <thead>
                        <tr>
                          {s.table.head.map((h) => (
                            <th key={h} scope="col">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {s.table.rows.map((row) => (
                          <tr key={row[0]}>
                            {row.map((cell, c) => (
                              <td key={c} data-label={s.table.head[c]}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {s.cta && s.cta.action === "cookies" && (
                  <button type="button" className="legal-btn" onClick={openCookieSettings}>
                    {s.cta.label}
                  </button>
                )}
                {s.cta && s.cta.to && (
                  <Link to={s.cta.to} className="legal-btn">
                    {s.cta.label}
                  </Link>
                )}
              </section>
            ))}
          </article>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}