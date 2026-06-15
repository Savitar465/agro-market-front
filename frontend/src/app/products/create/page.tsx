import { Button, Icon } from "@/components/ui";

export default function CreateProduct() {
  return (
    <div className="agro-wrap" style={{ padding: "28px 0 60px" }}>
      <form>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 20,
            maxWidth: 820,
          }}
        >
          {/* Perfil */}
          <section className="agro-panel">
            <h3
              style={{
                fontSize: 16,
                fontWeight: 650,
                margin: "0 0 4px",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <Icon name="user" size={18} style={{ color: "var(--primary)" }} />{" "}
              Perfil
            </h3>
            <p
              style={{
                margin: "0 0 16px",
                fontSize: 13.5,
                color: "var(--muted)",
              }}
            >
              Esta información se mostrará públicamente, así que cuida lo que
              compartes.
            </p>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 14,
              }}
            >
              <div style={{ gridColumn: "1 / -1" }}>
                <label htmlFor="username" className="agro-label">
                  Nombre de usuario
                </label>
                <input
                  id="username"
                  name="username"
                  type="text"
                  placeholder="janesmith"
                  className="agro-field"
                />
              </div>

              <div style={{ gridColumn: "1 / -1" }}>
                <label htmlFor="about" className="agro-label">
                  Acerca de
                </label>
                <textarea
                  id="about"
                  name="about"
                  rows={3}
                  className="agro-field"
                  style={{ minHeight: 90, resize: "vertical" }}
                  defaultValue={""}
                />
                <p
                  style={{
                    margin: "8px 0 0",
                    fontSize: 13,
                    color: "var(--muted)",
                  }}
                >
                  Escribe unas frases sobre ti.
                </p>
              </div>

              <div style={{ gridColumn: "1 / -1" }}>
                <label htmlFor="photo" className="agro-label">
                  Foto
                </label>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 999,
                      background: "var(--surface-2)",
                      color: "var(--faint)",
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Icon name="user" size={24} />
                  </span>
                  <Button type="button" variant="outline" size="sm">
                    Cambiar
                  </Button>
                </div>
              </div>

              <div style={{ gridColumn: "1 / -1" }}>
                <label htmlFor="cover-photo" className="agro-label">
                  Foto de portada
                </label>
                <div
                  style={{
                    border: "2px dashed var(--border)",
                    borderRadius: 12,
                    padding: 26,
                    textAlign: "center",
                    color: "var(--muted)",
                  }}
                >
                  <Icon name="box" size={28} style={{ opacity: 0.5 }} />
                  <div style={{ marginTop: 12, fontSize: 13.5 }}>
                    <label
                      htmlFor="file-upload"
                      style={{
                        cursor: "pointer",
                        fontWeight: 600,
                        color: "var(--primary)",
                      }}
                    >
                      Sube un archivo
                      <input
                        id="file-upload"
                        name="file-upload"
                        type="file"
                        className="sr-only"
                      />
                    </label>
                    <span> o arrástralo aquí</span>
                  </div>
                  <p
                    style={{
                      margin: "6px 0 0",
                      fontSize: 12,
                      color: "var(--faint)",
                    }}
                  >
                    PNG, JPG, GIF hasta 10MB
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Información personal */}
          <section className="agro-panel">
            <h3
              style={{
                fontSize: 16,
                fontWeight: 650,
                margin: "0 0 4px",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <Icon name="pin" size={18} style={{ color: "var(--primary)" }} />{" "}
              Información personal
            </h3>
            <p
              style={{
                margin: "0 0 16px",
                fontSize: 13.5,
                color: "var(--muted)",
              }}
            >
              Usa una dirección permanente donde puedas recibir correspondencia.
            </p>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 14,
              }}
            >
              <div>
                <label htmlFor="first-name" className="agro-label">
                  Nombre
                </label>
                <input
                  id="first-name"
                  name="first-name"
                  type="text"
                  autoComplete="given-name"
                  className="agro-field"
                />
              </div>

              <div>
                <label htmlFor="last-name" className="agro-label">
                  Apellido
                </label>
                <input
                  id="last-name"
                  name="last-name"
                  type="text"
                  autoComplete="family-name"
                  className="agro-field"
                />
              </div>

              <div style={{ gridColumn: "1 / -1" }}>
                <label htmlFor="email" className="agro-label">
                  Correo electrónico
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  className="agro-field"
                />
              </div>

              <div>
                <label htmlFor="country" className="agro-label">
                  País
                </label>
                <div className="agro-select-wrap" style={{ width: "100%" }}>
                  <select
                    id="country"
                    name="country"
                    autoComplete="country-name"
                    className="agro-select"
                    style={{ flex: 1 }}
                  >
                    <option>Bolivia</option>
                    <option>Perú</option>
                    <option>Argentina</option>
                  </select>
                  <Icon name="chevD" size={14} />
                </div>
              </div>

              <div style={{ gridColumn: "1 / -1" }}>
                <label htmlFor="street-address" className="agro-label">
                  Dirección
                </label>
                <input
                  id="street-address"
                  name="street-address"
                  type="text"
                  autoComplete="street-address"
                  className="agro-field"
                />
              </div>

              <div>
                <label htmlFor="city" className="agro-label">
                  Ciudad
                </label>
                <input
                  id="city"
                  name="city"
                  type="text"
                  autoComplete="address-level2"
                  className="agro-field"
                />
              </div>

              <div>
                <label htmlFor="region" className="agro-label">
                  Departamento / Provincia
                </label>
                <input
                  id="region"
                  name="region"
                  type="text"
                  autoComplete="address-level1"
                  className="agro-field"
                />
              </div>

              <div>
                <label htmlFor="postal-code" className="agro-label">
                  Código postal
                </label>
                <input
                  id="postal-code"
                  name="postal-code"
                  type="text"
                  autoComplete="postal-code"
                  className="agro-field"
                />
              </div>
            </div>
          </section>

          {/* Notificaciones */}
          <section className="agro-panel">
            <h3
              style={{
                fontSize: 16,
                fontWeight: 650,
                margin: "0 0 4px",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <Icon
                name="clipboard"
                size={18}
                style={{ color: "var(--primary)" }}
              />{" "}
              Notificaciones
            </h3>
            <p
              style={{
                margin: "0 0 16px",
                fontSize: 13.5,
                color: "var(--muted)",
              }}
            >
              Siempre te avisaremos de cambios importantes, pero tú eliges de
              qué más quieres enterarte.
            </p>

            <fieldset style={{ border: "none", padding: 0, margin: 0 }}>
              <legend style={{ fontSize: 14, fontWeight: 650, padding: 0 }}>
                Por correo
              </legend>
              <div
                style={{
                  marginTop: 14,
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                }}
              >
                <div style={{ display: "flex", gap: 12 }}>
                  <input
                    defaultChecked
                    id="comments"
                    name="comments"
                    type="checkbox"
                    aria-describedby="comments-description"
                    style={{ marginTop: 3, accentColor: "var(--primary)" }}
                  />
                  <div style={{ fontSize: 13.5 }}>
                    <label htmlFor="comments" style={{ fontWeight: 600 }}>
                      Comentarios
                    </label>
                    <p
                      id="comments-description"
                      style={{ margin: "2px 0 0", color: "var(--muted)" }}
                    >
                      Recibe un aviso cuando alguien comente una publicación.
                    </p>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 12 }}>
                  <input
                    id="candidates"
                    name="candidates"
                    type="checkbox"
                    aria-describedby="candidates-description"
                    style={{ marginTop: 3, accentColor: "var(--primary)" }}
                  />
                  <div style={{ fontSize: 13.5 }}>
                    <label htmlFor="candidates" style={{ fontWeight: 600 }}>
                      Candidatos
                    </label>
                    <p
                      id="candidates-description"
                      style={{ margin: "2px 0 0", color: "var(--muted)" }}
                    >
                      Recibe un aviso cuando un candidato se postule.
                    </p>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 12 }}>
                  <input
                    id="offers"
                    name="offers"
                    type="checkbox"
                    aria-describedby="offers-description"
                    style={{ marginTop: 3, accentColor: "var(--primary)" }}
                  />
                  <div style={{ fontSize: 13.5 }}>
                    <label htmlFor="offers" style={{ fontWeight: 600 }}>
                      Ofertas
                    </label>
                    <p
                      id="offers-description"
                      style={{ margin: "2px 0 0", color: "var(--muted)" }}
                    >
                      Recibe un aviso cuando un candidato acepte o rechace una
                      oferta.
                    </p>
                  </div>
                </div>
              </div>
            </fieldset>

            <fieldset
              style={{ border: "none", padding: 0, margin: "24px 0 0" }}
            >
              <legend style={{ fontSize: 14, fontWeight: 650, padding: 0 }}>
                Notificaciones push
              </legend>
              <p
                style={{
                  margin: "4px 0 0",
                  fontSize: 13.5,
                  color: "var(--muted)",
                }}
              >
                Se envían por SMS a tu teléfono móvil.
              </p>
              <div
                style={{
                  marginTop: 14,
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <input
                    defaultChecked
                    id="push-everything"
                    name="push-notifications"
                    type="radio"
                    style={{ accentColor: "var(--primary)" }}
                  />
                  <label
                    htmlFor="push-everything"
                    style={{ fontSize: 13.5, fontWeight: 600 }}
                  >
                    Todo
                  </label>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <input
                    id="push-email"
                    name="push-notifications"
                    type="radio"
                    style={{ accentColor: "var(--primary)" }}
                  />
                  <label
                    htmlFor="push-email"
                    style={{ fontSize: 13.5, fontWeight: 600 }}
                  >
                    Igual que el correo
                  </label>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <input
                    id="push-nothing"
                    name="push-notifications"
                    type="radio"
                    style={{ accentColor: "var(--primary)" }}
                  />
                  <label
                    htmlFor="push-nothing"
                    style={{ fontSize: 13.5, fontWeight: 600 }}
                  >
                    Sin notificaciones push
                  </label>
                </div>
              </div>
            </fieldset>
          </section>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-end",
              gap: 12,
            }}
          >
            <Button type="button" variant="outline">
              Cancelar
            </Button>
            <Button type="submit" icon="check">
              Guardar
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
