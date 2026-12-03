import React, { useState } from 'react';
import BG_IMAGE from '../../Assets/Images/Login/Loginbg.jpg';
import Long_LOGO from '../../Assets/Images/logo/logo.png';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import { useNavigate } from "react-router-dom";

const Login = () => {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        userName: '',
        password: ''
    });
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('success');
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((current) => ({
            ...current,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setIsLoading(true);
        setMessage('');

        try {
            const response = await fetch('/api/User/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const contentType = response.headers.get('content-type') || '';
            const data = contentType.includes('application/json')
                ? await response.json()
                : { message: await response.text() };

            if (!response.ok) {
                const errorMessage = data.message || 'Login failed.';
                setMessageType('error');
                setMessage(errorMessage);
                return;
            }

            // Server uses session cookies; we keep a lightweight client flag for UI routing.
            // Store something stable so AppLayout can detect "authenticated".
            localStorage.setItem("token", data.userId || data.userName || "session");
            localStorage.setItem("loggedInUserRowId", data.id ? String(data.id) : "");
            localStorage.setItem("userName", data.userName || "");
            localStorage.setItem("userId", data.userId || "");
            localStorage.setItem("userGs", data.userGs || "");
            localStorage.setItem("compId", data.compId || "");

            setMessageType('success');
            setMessage(data.message || 'Logged in successfully.');
            navigate("/Dashboard");

        } catch (error) {
            const errorMessage = 'Unable to reach the login service.';
            setMessageType('error');
            setMessage(errorMessage);           
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <div className='container-fluid col-md-12 nopadding rownomargin'>
                <div className='row nopadding rownomargin'>
                    <div className='col-md-6 nopadding rownomargin'>
                        <div className='Login-image'>
                            <img src={BG_IMAGE} alt='Login background' />
                        </div>
                    </div>
                    <div className='col-md-6 nopadding rownomargin' style={{ backgroundColor: '#fff' }}>
                        <Container component='main' sx={{ width: '100% !important', backgroundColor: '#fff' }} className='nopadding rownomargin'>
                            <Box sx={{ boxShadow: 3, borderRadius: 2, px: 4, py: 20, marginTop: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100vh' }}>
                                <div className='Login-logo' style={{ marginBottom: '20px' }}>
                                    <img src={Long_LOGO} alt='Logo' />
                                </div>
                                <Typography component='h1' variant='h5'>Login</Typography>
                                <Box component='form' onSubmit={handleSubmit} sx={{ width: '100%' }}>
                                    <Box sx={{ mt: 2, minHeight: '88px' }}>
                                        {message && (
                                            <Alert
                                                severity={messageType}
                                                sx={{
                                                    maxHeight: '88px',
                                                    overflowY: 'auto',
                                                    alignItems: 'flex-start',
                                                    wordBreak: 'break-word'
                                                }}
                                            >
                                                {message}
                                            </Alert>
                                        )}
                                    </Box>
                                    <TextField margin='normal' required fullWidth id='userName' label='Login ID' name='userName' value={formData.userName} onChange={handleChange} autoComplete='username' autoFocus />
                                    <TextField margin='normal' required fullWidth name='password' label='Password' type='password' id='password' value={formData.password} onChange={handleChange} autoComplete='current-password' />
                                    <FormControlLabel control={<Checkbox value='remember' color='primary' />} label='Remember me' />
                                    <Button type='submit' fullWidth variant='contained' sx={{ mt: 3, mb: 2 }} disabled={isLoading}>
                                        {isLoading ? 'Signing In...' : 'Sign In'}
                                    </Button>
                                </Box>
                            </Box>
                        </Container>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Login;

