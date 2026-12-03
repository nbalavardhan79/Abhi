import React from 'react';
import { Grid, Paper, Typography, Box, LinearProgress } from '@mui/material';

const cardStyle = {
  padding: '16px',
  borderRadius: '12px',
  height: '100%',
};

const titleStyle = {
  fontWeight: 600,
  marginBottom: '8px',
};

const numberStyle = {
  fontSize: '1.8rem',
  fontWeight: 700,
};

const labelStyle = {
  fontSize: '0.9rem',
  color: '#666',
};

const Dashboard = () => {
  const stats = {
    Consultation: 250,
    occupiedBeds: 192,
    PendingSessions: 30,
    icuOccupied: 24,
    OnBedPatients: 18,
    todaysDischarges: 12,
    emergencyPatients: 9,
    ProjectsPlanned: 7,
    opAppointments: 86,
    staffOnDuty: 62,
    bedOccupancy: 47
  };

  const bedOccupancy = Math.round((stats.occupiedBeds / Math.max(1, stats.Consultation)) * 100);
  const pendingSessionsPercent = Math.round((stats.icuOccupied / Math.max(1, stats.PendingSessions)) * 100);

  return (
    <Box sx={{ padding: 3 }}>
      <Typography variant="h5" sx={{ fontWeight: 700, mb: 3 }}>
        HIMS Overview (Dummy Data)
      </Typography>

      <Grid container spacing={2}>
        <Grid item xs={12} md={3}>
          <Paper elevation={3} sx={cardStyle}>
            <Typography sx={titleStyle}>Consultation</Typography>
            <Typography sx={numberStyle}>{stats.Consultation}</Typography>
            {/*<Typography sx={labelStyle}>*/}
            {/*  Occupied: {stats.occupiedBeds} ({bedOccupancy}%)*/}
            {/*</Typography>*/}
            <Box sx={{ mt: 1 }}>
              <LinearProgress
                variant="determinate"
                value={bedOccupancy}
                color={bedOccupancy > 85 ? 'error' : 'primary'}
              />
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={3}>
          <Paper elevation={3} sx={cardStyle}>
            <Typography sx={titleStyle}>Pending Sessions</Typography>
            <Typography sx={numberStyle}>{stats.PendingSessions}</Typography>
            {/*<Typography sx={labelStyle}>*/}
            {/*  Occupied: {stats.icuOccupied} ({PendingSessions}%)*/}
            {/*</Typography>*/}
            <Box sx={{ mt: 1 }}>
              <LinearProgress
                variant="determinate"
                value={pendingSessionsPercent}
                color={pendingSessionsPercent > 85 ? 'error' : 'primary'}
              />
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={3}>
          <Paper elevation={3} sx={cardStyle}>
                      <Typography sx={titleStyle}>OnBed Patients</Typography>
            <Typography sx={numberStyle}>{stats.OnBedPatients}</Typography>
            <Typography sx={labelStyle}>Discharges: {stats.todaysDischarges}</Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={3}>
          <Paper elevation={3} sx={cardStyle}>
            <Typography sx={titleStyle}>Emergency</Typography>
            <Typography sx={numberStyle}>{stats.emergencyPatients}</Typography>
            <Typography sx={labelStyle}>Patients in ER right now</Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper elevation={3} sx={cardStyle}>
            <Typography sx={titleStyle}>Projects</Typography>
            <Typography sx={numberStyle}>{stats.ProjectsPlanned}</Typography>
            <Typography sx={labelStyle}>Planned for today</Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper elevation={3} sx={cardStyle}>
            <Typography sx={titleStyle}>Outpatient Appointments</Typography>
            <Typography sx={numberStyle}>{stats.opAppointments}</Typography>
            <Typography sx={labelStyle}>Scheduled for today</Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper elevation={3} sx={cardStyle}>
            <Typography sx={titleStyle}>Staff On Duty</Typography>
            <Typography sx={numberStyle}>{stats.staffOnDuty}</Typography>
            <Typography sx={labelStyle}>Doctors, nurses & support staff</Typography>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;