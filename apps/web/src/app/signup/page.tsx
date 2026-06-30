import type { Metadata } from 'next';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import NextLink from 'next/link';
import type { FormConfig } from '@/types/form.types';
import formConfig from '@/config/signup-form.json';
import DynamicForm from '@/components/DynamicForm';

export const metadata: Metadata = {
  title: 'Sign Up',
  description: 'Create your account to get started.',
};

export default function SignupPage() {
  const config = formConfig as FormConfig;

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        py: 4,
        bgcolor: 'background.default',
      }}
    >
      <Container maxWidth="sm">
        <Card elevation={3}>
          <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
            <Link
              component={NextLink}
              href="/"
              underline="hover"
              color="text.secondary"
              sx={{ display: 'inline-flex', alignItems: 'center', mb: 2, fontSize: 14 }}
            >
              ← Back to Home
            </Link>
            <Typography variant="h4" component="h1" fontWeight={700} gutterBottom>
              {config.formTitle}
            </Typography>
            {config.formDescription && (
              <Typography variant="body2" color="text.secondary" mb={1}>
                {config.formDescription}
              </Typography>
            )}
            <Divider sx={{ my: 3 }} />
            <DynamicForm config={config} />
            <Typography variant="body2" color="text.secondary" textAlign="center" mt={3}>
              Already have an account?{' '}
              <Link component={NextLink} href="/login" underline="hover">
                Sign in
              </Link>
            </Typography>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
