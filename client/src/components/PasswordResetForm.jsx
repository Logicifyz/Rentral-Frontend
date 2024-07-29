// PasswordResetForm.jsx
import React, { useState } from 'react';
import axios from 'axios';

const PasswordResetForm = () => {
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [step, setStep] = useState(1);

    const handleVerifyCode = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.post('http://localhost:3001/api/verifyresetcode', { email, code });
            setMessage(response.data.message);
            setStep(2); // Move to the next step if verification is successful
        } catch (error) {
            setMessage('Invalid verification code');
            console.error(error);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();

        if (newPassword.length < 8) {
            setMessage('Password must be at least 8 characters long');
            return;
        }
        if (newPassword !== confirmPassword) {
            setMessage('Passwords do not match');
            return;
        }

        try {
            const response = await axios.post('http://localhost:3001/api/resetpassword', { email, newPassword });
            setMessage(response.data.message);
        } catch (error) {
            setMessage('Failed to reset password');
            console.error(error);
        }
    };

    return (
        <div>
            {step === 1 ? (
                <form onSubmit={handleVerifyCode}>
                    <input 
                        type="email" 
                        value={email} 
                        onChange={(e) => setEmail(e.target.value)} 
                        placeholder="Enter your email" 
                        required 
                    />
                    <input 
                        type="text" 
                        value={code} 
                        onChange={(e) => setCode(e.target.value)} 
                        placeholder="Enter the verification code" 
                        required 
                    />
                    <button type="submit">Verify Code</button>
                    {message && <p>{message}</p>}
                </form>
            ) : (
                <form onSubmit={handleResetPassword}>
                    <input 
                        type="password" 
                        value={newPassword} 
                        onChange={(e) => setNewPassword(e.target.value)} 
                        placeholder="Enter new password" 
                        required 
                    />
                    <input 
                        type="password" 
                        value={confirmPassword} 
                        onChange={(e) => setConfirmPassword(e.target.value)} 
                        placeholder="Confirm new password" 
                        required 
                    />
                    <button type="submit">Reset Password</button>
                    {message && <p>{message}</p>}
                </form>
            )}
        </div>
    );
};

export default PasswordResetForm;
