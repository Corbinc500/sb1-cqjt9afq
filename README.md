# Ski Compare

A full-stack web application for browsing, comparing, and managing ski equipment. Built with Next.js 13, TypeScript, Tailwind CSS, and Supabase.

## Features

### Public Features
- Browse comprehensive ski catalog with advanced filtering
- Filter by brand, year, ski level, type, rating, price range, and keywords
- View detailed ski specifications and reviews
- Compare up to 6 skis side-by-side
- Submit ski suggestions for review
- Responsive design for all devices

### Admin Features
- Secure admin authentication with rate limiting
- Full CRUD operations for ski catalog
- Bulk import from CSV files
- Review and approve/reject user submissions
- Password management

## Prerequisites

- Node.js 18+ and npm
- Supabase account and project (required for full functionality)

**Note**: The application can run without Supabase configured, but will display a setup message on public pages. Admin features require Supabase to be properly configured.

## Setup Instructions

### 1. Clone and Install

```bash
git clone <repository-url>
cd project
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SERVICE_ROLE_KEY=your_supabase_service_role_key

# Admin Credentials
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your_secure_password_here

# Session Secret (generate with: openssl rand -base64 32)
SESSION_SECRET=your_generated_secret_here
```

**Important Security Notes:**
- Never commit the `.env.local` file to version control
- Use a strong password for ADMIN_PASSWORD (min 12 characters, mixed case, numbers, symbols)
- Generate a unique SESSION_SECRET using `openssl rand -base64 32`
- The admin user will be automatically created when you first access any admin route (e.g., `/admin/login`)

### 3. Database Setup

The database schema has already been applied to your Supabase instance. The migration creates:

- `skis` table: Complete ski catalog with specifications
- `suggestions` table: User-submitted ski suggestions
- `admin_users` table: Admin authentication
- Row Level Security (RLS) policies for data protection
- Indexes for optimal query performance

### 4. Seed Data

Import the initial ski catalog from CSV:

```bash
npm run seed
```

This will import all skis from `data/skis_data.csv` into your database.

### 5. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:3000` to see the application.

## Admin Access

1. Navigate to `/admin/login`
2. Use the credentials from your `.env.local` file:
   - Username: Value of `ADMIN_USERNAME`
   - Password: Value of `ADMIN_PASSWORD`

### Security Features
- Passwords are hashed with bcrypt before storage
- HTTP-only secure session cookies
- Rate limiting: Account locks for 15 minutes after 5 failed login attempts
- Server-side session validation

## Managing the Ski Catalog

### Adding Individual Skis

1. Log in to admin dashboard
2. Navigate to "Skis" → "Add New Ski"
3. Fill in all required fields
4. Slug is auto-generated from brand + name + year

### Bulk Import from CSV

1. Navigate to Admin → "Bulk Import"
2. Prepare your CSV file with these exact column headers:

```csv
Year,Brand,Ski name,Img1,Img2,Img3,Ski level,Type,Technology,Core,Terrain recommendations,Reviews,Ski rating in stars,Price new,Price now,Price used
```

3. Paste CSV content into the import tool
4. Preview and validate the data
5. Click "Import" to add all skis

**CSV Format Notes:**
- Required fields: Year, Brand, Ski name, Ski level, Type, Ski rating in stars
- Prices can be empty (will be NULL)
- Images should be URLs
- Use comma-separated format
- First row must be headers

### Editing Skis

1. Go to Admin → "Skis"
2. Click "Edit" on any ski
3. Update fields and save
4. Slug will be regenerated if brand/name/year changes

### Deleting Skis

1. Go to Admin → "Skis"
2. Click "Delete" on any ski
3. Confirm deletion (this action cannot be undone)

## Reviewing Suggestions

1. Navigate to Admin → "Suggestions"
2. View pending submissions
3. Options:
   - **Approve**: Convert suggestion to a ski (you can edit fields before approval)
   - **Reject**: Mark as rejected with optional reason
4. Approved skis appear in the main catalog immediately

## Updating Admin Password

1. Go to Admin → "Settings"
2. Enter current password
3. Enter new password (twice to confirm)
4. Save changes

Note: The initial password comes from the `ADMIN_PASSWORD` env var. After changing it through the UI, the env var no longer matters (the hashed password is stored in the database).

## Project Structure

```
project/
├── app/                      # Next.js 13 App Router pages
│   ├── admin/               # Admin dashboard pages
│   ├── api/                 # API routes
│   ├── compare/             # Compare page
│   ├── skis/[slug]/         # Individual ski details
│   ├── suggest/             # Suggestion submission
│   └── page.tsx             # Home page with filters
├── components/              # React components
│   ├── admin/              # Admin-specific components
│   ├── ui/                 # shadcn/ui components
│   └── ...                 # Feature components
├── lib/                     # Utilities and helpers
│   ├── auth.ts             # Authentication logic
│   ├── supabase/           # Supabase client setup
│   ├── types.ts            # TypeScript types
│   └── utils/              # Helper functions
├── hooks/                   # React hooks
│   └── use-compare.ts      # Compare functionality
├── scripts/                 # Utility scripts
│   └── seed.ts             # Database seeding
└── data/                    # Data files
    └── skis_data.csv       # Seed data
```

## Tech Stack

- **Framework**: Next.js 13 (App Router)
- **Language**: TypeScript
- **Database**: Supabase (PostgreSQL)
- **Authentication**: bcrypt + jose (JWT)
- **State Management**: Zustand (for compare feature)
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Icons**: Lucide React

## Production Deployment

### Environment Variables

Ensure all environment variables are set in your production environment:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SERVICE_ROLE_KEY`
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- `SESSION_SECRET`

### Build and Deploy

```bash
npm run build
npm run start
```

Or deploy to Vercel/Netlify with the environment variables configured in the platform.

## Troubleshooting

### "Database Not Configured" Message

If you see this message on the homepage:
1. Ensure all Supabase environment variables are set in `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SERVICE_ROLE_KEY`
2. Restart your development server after adding environment variables
3. Verify your Supabase credentials are correct (check Supabase dashboard → Settings → API)

### Admin User Not Created

If you can't log in, ensure:
1. `ADMIN_USERNAME` and `ADMIN_PASSWORD` are set in `.env.local`
2. Visit `/admin/login` to trigger admin user creation
3. Check server logs for any errors
4. Ensure Supabase credentials are correctly configured

### Seed Script Fails

Ensure:
1. Supabase credentials are correct in `.env.local`
2. CSV file exists at `data/skis_data.csv`
3. CSV has proper headers and formatting
4. Run with: `npm run seed`

### RLS Policies Blocking Access

If queries fail:
1. Verify RLS policies are created (check Supabase dashboard)
2. Ensure you're using the correct Supabase client (anon vs service role)
3. Admin operations use service role key

## License

MIT

## Support

For issues or questions, please open an issue on the repository.
