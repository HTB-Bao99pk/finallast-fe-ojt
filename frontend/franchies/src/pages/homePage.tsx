import type React from "react";

const HomePage: React.FC = () => {
    return (
        <div style={{ padding: '2rem', textAlign: 'center' }}>
            <h1>Welcome to FPT Rewards</h1>
            <p>Home Page</p>
            <div style={{ marginTop: '2rem' }}>
                <a href="/redeem" style={{ marginRight: '1rem', padding: '0.75rem 1.5rem', background: '#007bff', color: 'white', textDecoration: 'none', borderRadius: '8px' }}>
                    Go to Redeem Points
                </a>
                <a href="/admin" style={{ padding: '0.75rem 1.5rem', background: '#8B4513', color: 'white', textDecoration: 'none', borderRadius: '8px' }}>
                    Go to Admin
                </a>

                <a href="/staff/scan" style={{ marginLeft: '1rem', padding: '0.75rem 1.5rem', background: '#28a745', color: 'white', textDecoration: 'none', borderRadius: '8px' }}>
                    Staff Scan QR
                </a>
            </div>
        </div>
    );
}
export default HomePage;