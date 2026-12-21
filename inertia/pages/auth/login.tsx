import AuthLayout from '~/layouts/auth'
import { Form } from '@adonisjs/inertia/react'

export default function Login() {
  return (
    <>
      <h1 className="auth__title">Panel Admin MR KOI</h1>
      <p className="auth__sub">Masuk untuk mengelola katalog koi, champion, dan inquiry.</p>

      <Form route="session.store">
        {({ errors, processing }) => (
          <div className="auth__form">
            <div className="field">
              <label className="field__label" htmlFor="email">
                Email atau Username
              </label>
              <input
                id="email"
                name="email"
                type="text"
                className="field__input"
                autoComplete="username"
                placeholder="admin@mrkoiblitar.com atau ai"
                aria-invalid={errors.email ? 'true' : 'false'}
              />
              {errors.email && <span className="field__error">{errors.email}</span>}
            </div>

            <div className="field">
              <label className="field__label" htmlFor="password">
                Kata Sandi
              </label>
              <input
                id="password"
                name="password"
                type="password"
                className="field__input"
                autoComplete="current-password"
                placeholder="••••••••"
                aria-invalid={errors.password ? 'true' : 'false'}
              />
              {errors.password && <span className="field__error">{errors.password}</span>}
            </div>

            <button
              type="submit"
              className="btn btn--primary btn--block"
              disabled={processing}
              style={{ marginTop: 4 }}
            >
              {processing ? 'Memproses…' : 'Masuk'}
            </button>
          </div>
        )}
      </Form>
    </>
  )
}

Login.layout = [AuthLayout]
