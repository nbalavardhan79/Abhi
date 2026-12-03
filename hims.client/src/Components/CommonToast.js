import { useState } from 'react';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';

export const useCommonToast = () => {
    const [toastState, setToastState] = useState({
        open: false,
        severity: 'success',
        message: '',
    });

    const getToastMessage = (message) => {
        if (typeof message === 'string') return message;
        if (message?.response?.data?.message) return message.response.data.message;
        if (message?.message) return message.message;
        return 'Something went wrong';
    };

    const showToast = (message, severity = 'success') => {
        setToastState({
            open: true,
            severity,
            message: getToastMessage(message),
        });
    };

    const handleToastClose = (_, reason) => {
        if (reason === 'clickaway') {
            return;
        }

        setToastState((current) => ({
            ...current,
            open: false,
        }));
    };

    return {
        toastState,
        showToast,
        handleToastClose,
    };
};

const CommonToast = ({ toastState, onClose, centered = false }) => (
    <Snackbar
        open={toastState.open}
        autoHideDuration={toastState.progress !== undefined ? null : 3000}
        onClose={onClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        sx={centered ? {
            top: '50% !important',
            left: '50% !important',
            right: 'auto !important',
            bottom: 'auto !important',
            transform: 'translate(-50%, -50%)',
        } : undefined}
    >
        <Alert
            severity={toastState.severity}
            variant="filled"
            sx={{ width: '100%' }}
        >
            <Box sx={{ minWidth: toastState.progress !== undefined ? 280 : 'auto' }}>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {toastState.message}
                </Typography>
                {toastState.progress !== undefined && (
                    <LinearProgress
                        variant="determinate"
                        value={toastState.progress}
                        sx={{ height: 8, borderRadius: 1, mt: 1 }}
                    />
                )}
            </Box>
        </Alert>
    </Snackbar>
);

export default CommonToast;
