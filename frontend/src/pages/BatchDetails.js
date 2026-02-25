import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

const BatchDetails = () => {
  return (
    <Box sx={{ flexGrow: 1, p: 3 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>
          Batch Details
        </Typography>
        <Typography variant="body1">
          Batch details functionality will be implemented here.
        </Typography>
      </Paper>
    </Box>
  );
};

export default BatchDetails;
