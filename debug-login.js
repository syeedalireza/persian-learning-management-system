async function testLogin() {
    try {
        console.log('Attempting login with default admin credentials...');
        const response = await fetch('http://localhost:3001/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: 'syeedalireza@yahoo.com',
                password: 'admin'
            })
        });

        if (response.ok) {
            const data = await response.json();
            console.log('Login successful:', data);
        } else {
            console.error('Login failed. Status:', response.status);
            const text = await response.text();
            console.error('Response:', text);
        }
    } catch (error) {
        console.error('Network error:', error.message);
    }
}

testLogin();
