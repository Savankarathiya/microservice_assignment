import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import NextLink from 'next/link';

const STACK_ITEMS = [
  { label: 'NestJS', color: 'error' },
  { label: 'Next.js 15', color: 'default' },
  { label: 'TCP Microservices', color: 'primary' },
  { label: 'PostgreSQL', color: 'info' },
  { label: 'Prisma ORM', color: 'secondary' },
  { label: 'Material UI', color: 'success' },
] as const;

export default function HomePage() {
  return (
    <Box
      component="main"
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        bgcolor: 'background.default',
      }}
    >
      <Container maxWidth="md">
        <Stack spacing={4} alignItems="center" textAlign="center">
          <Typography variant="h2" component="h1" fontWeight={700}>
            Microservice Architecture
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Production-ready NestJS monorepo with TCP inter-service communication
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap" justifyContent="center" gap={1}>
            {STACK_ITEMS.map(({ label, color }) => (
              <Chip key={label} label={label} color={color} variant="outlined" />
            ))}
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <Button
              variant="contained"
              size="large"
              component={NextLink}
              href="/signup"
              sx={{ px: 4 }}
            >
              Sign Up
            </Button>
            <Button
              variant="outlined"
              size="large"
              component={NextLink}
              href="/login"
              sx={{ px: 4 }}
            >
              Login
            </Button>
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}
