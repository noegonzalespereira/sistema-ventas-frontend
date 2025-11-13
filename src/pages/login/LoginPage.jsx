import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import logo from '../../assets/logo.jpg';
import { BsLock, BsEnvelope } from 'react-icons/bs'; // Iconos de Bootstrap
import { Container, Row, Col, Card, Button, Form, Alert } from 'react-bootstrap'; // Usando componentes de Bootstrap

export default function LoginPage() {
  const { login, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setErr('');
    try {
      await login(email, password);
    } catch (e) {
      setErr(e?.response?.data?.message || e.message || 'Error de login');
    }
  }

  return (
    <Container fluid className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh', background: 'var(--crema)' }}>
      <Row className="w-100 justify-content-center">
        <Col xs={12} sm={10} md={8} lg={6} xl={4}>
          <Card className="shadow-lg" style={{ borderRadius: '15px' }}>
            <Card.Body className="p-4">
              <div className="text-center mb-4">
                <img 
                  src={logo} 
                  alt="Logo" 
                  className="mb-3" 
                  style={{ width: '120px' }} 
                />
                <h2 style={{ marginTop: 0, marginBottom: 12, color: 'var(--marron)' }}>
                  Iniciar Sesión
                </h2>
              </div>
              <form onSubmit={onSubmit}>
                <div className="mb-3">
                  <label htmlFor="email" className="form-label" style={{ fontSize: '14px', color: 'var(--marron)' }}>
                    Correo
                  </label>
                  <div className="input-group">
                    <span className="input-group-text" style={{ backgroundColor: 'var(--cafe-claro)', borderColor: 'var(--marron)' }}>
                      <BsEnvelope />
                    </span>
                    <input
                      type="email"
                      id="email"
                      className="form-control"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="correo@ejemplo.com"
                      style={{ borderColor: 'var(--marron)' }}
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label htmlFor="password" className="form-label" style={{ fontSize: '14px', color: 'var(--marron)' }}>
                    Contraseña
                  </label>
                  <div className="input-group">
                    <span className="input-group-text" style={{ backgroundColor: 'var(--cafe-claro)', borderColor: 'var(--marron)' }}>
                      <BsLock />
                    </span>
                    <input
                      type="password"
                      id="password"
                      className="form-control"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      placeholder="••••••••"
                      style={{ borderColor: 'var(--marron)' }}
                    />
                  </div>
                </div>

                {err && (
                  <div style={{ 
                    color: 'var(--rojo)', 
                    background: 'rgba(183, 28, 28, 0.1)', 
                    border: '1px solid var(--rojo)', 
                    padding: '8px', 
                    borderRadius: '8px', 
                    marginBottom: '10px' 
                  }}>
                    {err}
                  </div>
                )}

                <Button
                  disabled={loading}
                  type="submit"
                  className="btn w-100 py-2"
                  style={{
                    backgroundColor: 'var(--marron)', 
                    borderColor: 'var(--marron)', 
                    fontWeight: 700
                  }}
                >
                  {loading ? 'Ingresando…' : 'Ingresar'}
                </Button>
              </form>

              <div className="text-center mt-3">
                <small>¿No tienes cuenta? <a href="/register" style={{ color: 'var(--marron)' }}>Regístrate aquí</a></small>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
