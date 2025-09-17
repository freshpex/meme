# MemeVerse - Your Ultimate Meme Platform

MemeVerse is a vibrant, mobile-responsive web application for browsing, managing, and enjoying memes, animations, and comic books. Built with modern web technologies and a fun, engaging design.

![MemeVerse Logo](https://placehold.co/600x200/FF4081/FFFFFF?text=MemeVerse)

## Features

- 🎨 **Beautiful Design**: Modern UI with a vibrant color palette and mobile-responsive design
- 🖼️ **Memes Gallery**: Browse, filter, and search for memes in various categories
- 🎬 **Animations**: Explore and enjoy animated content
- 📚 **Comic Books**: Discover and read comic books
- 👩‍💼 **Admin Dashboard**: Manage all content through an intuitive admin interface
- 🌓 **Dark/Light Mode**: Toggle between light and dark themes
- 📱 **Fully Responsive**: Works seamlessly on all devices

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

1. Create a new project in Supabase
2. Set up the following tables:
   - `memes`: For storing meme content
   - `animations`: For storing animation content
   - `comics`: For storing comic book content
3. Set up storage buckets for media files
4. Configure authentication for admin users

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
