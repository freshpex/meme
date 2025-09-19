# MemeVerse - Your Ultimate Entertainment Platform

MemeVerse is a vibrant, mobile-responsive web application for browsing, managing, and enjoying memes, animations, comic books, news, movies, TV series, and anime. Built with modern web technologies and a fun, engaging design.

![MemeVerse Logo](https://placehold.co/600x200/FF4081/FFFFFF?text=MemeVerse)

## Features

- 🎨 **Beautiful Design**: Modern UI with vibrant color palettes and mobile-responsive design
- 🖼️ **Memes Gallery**: Browse, filter, and search for memes in various categories
- 🎬 **Animations**: Explore and enjoy animated content with smooth playback
- 📚 **Comic Books**: Discover and read comic books with beautiful layouts
- 📰 **News Articles**: Stay updated with the latest news and articles
- 🎭 **Movies Database**: Explore movies with ratings, trailers, and detailed information
- 📺 **TV Series**: Discover TV series with season tracking and status updates
- 🎌 **Anime Collection**: Explore anime with episode tracking and beautiful Japanese-inspired design
- 👩‍💼 **Enhanced Admin Dashboard**: Manage all content through an intuitive admin interface with:
  - Drag & drop file uploads with live preview
  - Progress indicators for uploads
  - Mobile-responsive content management
  - Beautiful animations and transitions
- 🌓 **Dark/Light Mode**: Toggle between light and dark themes
- 📱 **Fully Responsive**: Works seamlessly on all devices
- 🔍 **Advanced Search & Filtering**: Powerful search across all content types
- 🏷️ **Tagging System**: Organize content with flexible tags
- 📱 **Social Sharing**: Native share API with fallback support

## Tech Stack

- **Frontend**: React with TypeScript
- **Build Tool**: Vite for lightning-fast development
- **Styling**: TailwindCSS for utility-first styling
- **Animations**: Framer Motion for smooth animations
- **Routing**: React Router for client-side routing
- **Backend**: Supabase for authentication, database, and storage
- **Icons**: React Icons library

## Getting Started

### Prerequisites

- Node.js (v16+)
- npm or yarn
- Supabase account (for backend functionality)

### Installation

1. Clone the repository
   ```bash
   git clone https://github.com/yourusername/memeverse.git
   cd memeverse
   ```

2. Install dependencies
   ```bash
   npm install
   # or
   yarn install
   ```

3. Create a `.env` file in the root directory and add your Supabase credentials
   ```
   VITE_SUPABASE_URL=your_supabase_url_here
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here
   ```

4. Start the development server
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. Open your browser and navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
# or
yarn build
```

## Project Structure

```
memeverse/
├── public/             # Static assets
├── src/
│   ├── assets/         # Images and other assets
│   ├── components/     # Reusable components
│   │   ├── layout/     # Layout components
│   │   └── ui/         # UI components
│   ├── context/        # React context providers
│   ├── hooks/          # Custom React hooks
│   ├── lib/            # Library code and utility functions
│   ├── pages/          # Page components
│   └── types/          # TypeScript type definitions
├── .env                # Environment variables
└── .env.example        # Example environment variables
```

## Supabase Setup

### Database Tables

1. Create a new project in Supabase
2. Set up the following tables using the SQL schema in `database/`:
   - `memes`: For storing meme content
   - `animations`: For storing animation content  
   - `comics`: For storing comic book content
   - `news`: For storing news articles
   - `movies`: For storing movie information
   - `series`: For storing TV series data
   - `anime`: For storing anime information
   - `profiles`: For user profiles and admin roles

### Storage Buckets Setup

3. **Automated Setup**: Run the storage bucket setup script:
   ```bash
   npm run setup:new-content
   ```
   
   This will create the following storage buckets:
   - `memes` - For meme images
   - `animations` - For animation files
   - `comics` - For comic book covers
   - `news` - For news article images
   - `movies` - For movie posters
   - `series` - For TV series posters
   - `anime` - For anime posters

4. **Manual Setup**: If the automated setup doesn't work, manually create the buckets and run the SQL policies provided by the script.

5. Configure authentication for admin users by setting `role = 'admin'` in the profiles table.

### Environment Variables

Create a `.env` file with:
```
VITE_SUPABASE_URL=your_supabase_url_here
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here
# Optional for storage bucket setup:
VITE_SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

### Complete Database Schema

Run the SQL scripts in the following order:
1. `database/supabase.sql` - Main tables and functions
2. `database/new-content-types.sql` - Additional content types
3. Storage policies from the setup script output

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

Distributed under the MIT License. See `LICENSE` for more information.

## Contact

Your Name - [@yourtwitter](https://twitter.com/yourtwitter) - email@example.com

Project Link: [https://github.com/yourusername/memeverse](https://github.com/yourusername/memeverse)

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      ...tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      ...tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      ...tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
