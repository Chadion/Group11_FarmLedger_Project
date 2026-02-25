import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const Traceability = () => {
  return (
    <Box sx={{ flexGrow: 1, p: 3 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          Traceability
        </Typography>
        <Typography variant="body1">
          Traceability functionality will be implemented here.
        </Typography>
      </Paper>
    </Box>
  );
};

export default Traceability;
