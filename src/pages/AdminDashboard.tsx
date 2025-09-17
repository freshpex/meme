import { useState } from 'react';
import { FaPlus, FaEdit, FaTrash, FaImage, FaFilm, FaBook } from 'react-icons/fa';
import Button from '../components/ui/Button';
import { motion } from 'framer-motion';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState<'memes' | 'animations' | 'comics'>('memes');

  const tabs = [
    { id: 'memes', label: 'Memes', icon: <FaImage /> },
    { id: 'animations', label: 'Animations', icon: <FaFilm /> },
    { id: 'comics', label: 'Comics', icon: <FaBook /> },
  ] as const;

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl md:text-4xl font-display">Admin Dashboard</h1>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="flex overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-4 px-6 text-sm font-medium border-b-2 whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-primary text-primary'
                    : 'border-transparent hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'memes' && <MemeManager />}
          {activeTab === 'animations' && <AnimationManager />}
          {activeTab === 'comics' && <ComicManager />}
        </div>
      </div>
    </div>
  );
};

// Meme Manager Component
const MemeManager = () => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Mock memes data for the admin panel
  const memes = [
    { id: '1', title: 'Confused Math Lady', category: 'Reaction', createdAt: '2023-09-12' },
    { id: '2', title: 'Distracted Boyfriend', category: 'Classic', createdAt: '2023-09-10' },
    { id: '3', title: 'Drake Hotline Bling', category: 'Music', createdAt: '2023-09-08' },
    { id: '4', title: 'Two Buttons', category: 'Decision', createdAt: '2023-09-05' },
    { id: '5', title: 'Change My Mind', category: 'Challenge', createdAt: '2023-09-02' },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Manage Memes</h2>
        <Button
          leftIcon={<FaPlus />}
          onClick={() => setIsAddModalOpen(true)}
        >
          Add New Meme
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-100 dark:bg-gray-700">
            <tr>
              <th className="py-3 px-4 text-left">Title</th>
              <th className="py-3 px-4 text-left">Category</th>
              <th className="py-3 px-4 text-left">Created At</th>
              <th className="py-3 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {memes.map((meme) => (
              <motion.tr 
                key={meme.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="hover:bg-gray-50 dark:hover:bg-gray-750"
              >
                <td className="py-3 px-4">{meme.title}</td>
                <td className="py-3 px-4">{meme.category}</td>
                <td className="py-3 px-4">{meme.createdAt}</td>
                <td className="py-3 px-4">
                  <div className="flex justify-center gap-2">
                    <button
                      className="text-secondary hover:text-secondary/80"
                      aria-label="Edit"
                    >
                      <FaEdit />
                    </button>
                    <button
                      className="text-red-500 hover:text-red-400"
                      aria-label="Delete"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full"
          >
            <h3 className="text-xl font-semibold mb-4">Add New Meme</h3>
            <form>
              <div className="mb-4">
                <label className="block mb-1">Title</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800"
                  placeholder="Enter meme title"
                />
              </div>
              <div className="mb-4">
                <label className="block mb-1">Category</label>
                <select className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800">
                  <option value="">Select category</option>
                  <option value="Reaction">Reaction</option>
                  <option value="Classic">Classic</option>
                  <option value="Music">Music</option>
                  <option value="Decision">Decision</option>
                  <option value="Challenge">Challenge</option>
                </select>
              </div>
              <div className="mb-4">
                <label className="block mb-1">Image</label>
                <input
                  type="file"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800"
                />
              </div>
              <div className="mb-4">
                <label className="block mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800"
                  placeholder="funny, viral, trending"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsAddModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button>
                  Save Meme
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

// Animation Manager Component
const AnimationManager = () => {
  // Mock animations data
  const animations = [
    { id: '1', title: 'Dancing Baby Groot', category: 'Movies', duration: '10s', createdAt: '2023-09-11' },
    { id: '2', title: 'Nyan Cat', category: 'Classics', duration: '15s', createdAt: '2023-09-09' },
    { id: '3', title: 'Dancing Banana', category: 'Food', duration: '8s', createdAt: '2023-09-07' },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Manage Animations</h2>
        <Button leftIcon={<FaPlus />}>
          Add New Animation
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-100 dark:bg-gray-700">
            <tr>
              <th className="py-3 px-4 text-left">Title</th>
              <th className="py-3 px-4 text-left">Category</th>
              <th className="py-3 px-4 text-left">Duration</th>
              <th className="py-3 px-4 text-left">Created At</th>
              <th className="py-3 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {animations.map((animation) => (
              <motion.tr 
                key={animation.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="hover:bg-gray-50 dark:hover:bg-gray-750"
              >
                <td className="py-3 px-4">{animation.title}</td>
                <td className="py-3 px-4">{animation.category}</td>
                <td className="py-3 px-4">{animation.duration}</td>
                <td className="py-3 px-4">{animation.createdAt}</td>
                <td className="py-3 px-4">
                  <div className="flex justify-center gap-2">
                    <button
                      className="text-secondary hover:text-secondary/80"
                      aria-label="Edit"
                    >
                      <FaEdit />
                    </button>
                    <button
                      className="text-red-500 hover:text-red-400"
                      aria-label="Delete"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Comic Manager Component
const ComicManager = () => {
  // Mock comics data
  const comics = [
    { id: '1', title: 'Super Meme Adventures', author: 'John Doe', category: 'Superhero', pages: 24, createdAt: '2023-09-10' },
    { id: '2', title: 'Internet Culture Chronicles', author: 'Jane Smith', category: 'Slice of Life', pages: 32, createdAt: '2023-09-08' },
    { id: '3', title: 'Meme Team: Origins', author: 'Alex Johnson', category: 'Origin Story', pages: 48, createdAt: '2023-09-06' },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Manage Comics</h2>
        <Button leftIcon={<FaPlus />}>
          Add New Comic
        </Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-100 dark:bg-gray-700">
            <tr>
              <th className="py-3 px-4 text-left">Title</th>
              <th className="py-3 px-4 text-left">Author</th>
              <th className="py-3 px-4 text-left">Category</th>
              <th className="py-3 px-4 text-left">Pages</th>
              <th className="py-3 px-4 text-left">Created At</th>
              <th className="py-3 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {comics.map((comic) => (
              <motion.tr 
                key={comic.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="hover:bg-gray-50 dark:hover:bg-gray-750"
              >
                <td className="py-3 px-4">{comic.title}</td>
                <td className="py-3 px-4">{comic.author}</td>
                <td className="py-3 px-4">{comic.category}</td>
                <td className="py-3 px-4">{comic.pages}</td>
                <td className="py-3 px-4">{comic.createdAt}</td>
                <td className="py-3 px-4">
                  <div className="flex justify-center gap-2">
                    <button
                      className="text-secondary hover:text-secondary/80"
                      aria-label="Edit"
                    >
                      <FaEdit />
                    </button>
                    <button
                      className="text-red-500 hover:text-red-400"
                      aria-label="Delete"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;