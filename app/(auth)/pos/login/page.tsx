import LoginForm from '@/components/LoginForm';

export const metadata = { title: 'Login Kasir' };

export default function PosLogin() {
  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-sm-8 col-md-5">
          <div className="card shadow-sm border-0">
            <div className="card-body p-4 p-lg-5">
              <div className="text-center mb-4">
                <img src="/logo.png" alt="Logo" className="brand-logo mb-3" width={56} height={56} />
                <h1 className="h4 fw-bold mb-1">Sistem Kasir</h1>
                <p className="text-secondary small mb-0">Maxi Laundry - Plaju, Palembang</p>
              </div>
              <LoginForm area="pos" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
