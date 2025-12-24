import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

// Available board colors
const BOARD_COLORS = [
    { name: 'Blue', value: '#3b82f6' },
    { name: 'Green', value: '#22c55e' },
    { name: 'Purple', value: '#8b5cf6' },
    { name: 'Pink', value: '#ec4899' },
    { name: 'Orange', value: '#f97316' },
    { name: 'Teal', value: '#14b8a6' },
    { name: 'Red', value: '#ef4444' },
    { name: 'Indigo', value: '#6366f1' },
];

// Confirm Dialog Component
function ConfirmDialog({ isOpen, title, message, onConfirm, onCancel, confirmText = 'Delete', confirmStyle = 'danger' }) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 flex items-center justify-center z-50">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onCancel}></div>
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-6 max-w-sm w-full z-10 mx-4">
                <div className="flex items-center gap-3 mb-4">
                    <span className="text-2xl">⚠️</span>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">{title}</h2>
                </div>
                <p className="text-slate-600 dark:text-slate-400 mb-6">{message}</p>
                <div className="flex justify-end gap-3">
                    <button
                        onClick={onCancel}
                        className="rounded-xl bg-slate-100 dark:bg-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 cursor-pointer transition-all"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        className={`rounded-xl px-4 py-2 text-sm font-medium text-white cursor-pointer transition-colors ${confirmStyle === 'danger'
                                ? 'bg-red-600 hover:bg-red-700'
                                : 'bg-indigo-600 hover:bg-indigo-700'
                            }`}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function BoardsPage() {
    const [boards, setBoards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [newBoard, setNewBoard] = useState({ title: '', color: '#3b82f6' });
    const [creating, setCreating] = useState(false);
    const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, boardId: null, boardTitle: '' });
    const [editingId, setEditingId] = useState(null);
    const [editTitle, setEditTitle] = useState('');

    // Fetch boards on mount
    useEffect(() => {
        fetchBoards();
    }, []);

    const fetchBoards = async () => {
        try {
            setLoading(true);
            const data = await api.getBoards();
            setBoards(data.boards || []);
        } catch (err) {
            setError(err.message || 'Failed to load boards');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateBoard = async (e) => {
        e.preventDefault();
        if (!newBoard.title.trim()) return;

        try {
            setCreating(true);
            const data = await api.createBoard(newBoard);
            setBoards((prev) => [...prev, data.board]);
            setNewBoard({ title: '', color: '#3b82f6' });
            setShowModal(false);
        } catch (err) {
            setError(err.message || 'Failed to create board');
        } finally {
            setCreating(false);
        }
    };

    const handleDeleteBoard = (boardId, boardTitle) => {
        setConfirmDialog({ isOpen: true, boardId, boardTitle });
    };

    const confirmDeleteBoard = async () => {
        const boardId = confirmDialog.boardId;
        setConfirmDialog({ isOpen: false, boardId: null, boardTitle: '' });

        try {
            await api.deleteBoard(boardId);
            setBoards((prev) => prev.filter((b) => b._id !== boardId));
        } catch (err) {
            setError(err.message || 'Failed to delete board');
        }
    };

    const startEditing = (board) => {
        setEditingId(board._id);
        setEditTitle(board.title);
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditTitle('');
    };

    const saveTitle = async (boardId) => {
        if (!editTitle.trim()) {
            cancelEditing();
            return;
        }

        try {
            await api.updateBoard(boardId, { title: editTitle.trim() });
            setBoards((prev) =>
                prev.map((b) => (b._id === boardId ? { ...b, title: editTitle.trim() } : b))
            );
        } catch (err) {
            setError(err.message || 'Failed to update board');
        } finally {
            cancelEditing();
        }
    };

    if (loading) {
        return (
            <section className="space-y-6">
                <div>
                    <p className="text-sm uppercase tracking-wide text-slate-500 dark:text-slate-400">Your workspace</p>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Boards</h1>
                </div>
                <div className="flex items-center justify-center py-12">
                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
                </div>
            </section>
        );
    }

    return (
        <section className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm uppercase tracking-wide text-slate-500 dark:text-slate-400">Your workspace</p>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Boards</h1>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2.5 text-sm font-medium text-white transition-colors cursor-pointer"
                >
                    + Create Board
                </button>
            </div>

            {error && (
                <div className="rounded-lg bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 p-3 text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                    {error}
                    <button onClick={() => setError('')} className="ml-auto font-medium hover:underline cursor-pointer">
                        Dismiss
                    </button>
                </div>
            )}

            {boards.length === 0 ? (
                <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                    <div className="mx-auto w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center mb-4">
                        <span className="text-3xl">📋</span>
                    </div>
                    <h3 className="text-xl font-semibold text-slate-900 dark:text-white">No boards yet</h3>
                    <p className="text-slate-500 dark:text-slate-400 mt-2">Create your first board to get started.</p>
                    <button
                        onClick={() => setShowModal(true)}
                        className="mt-6 rounded-lg bg-indigo-600 hover:bg-indigo-700 px-5 py-2.5 text-sm font-medium text-white transition-colors cursor-pointer"
                    >
                        Create Your First Board
                    </button>
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {boards.map((board) => (
                        <article
                            key={board._id}
                            className="group relative rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700 hover:shadow-md transition-shadow overflow-hidden"
                        >
                            <div
                                className="h-24"
                                style={{ backgroundColor: board.color || '#3b82f6' }}
                            />
                            <div className="p-4">
                                {editingId === board._id ? (
                                    <input
                                        type="text"
                                        value={editTitle}
                                        onChange={(e) => setEditTitle(e.target.value)}
                                        onBlur={() => saveTitle(board._id)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') saveTitle(board._id);
                                            if (e.key === 'Escape') cancelEditing();
                                        }}
                                        className="w-full text-lg font-semibold text-slate-900 dark:text-white bg-transparent border-b-2 border-indigo-500 outline-none"
                                        autoFocus
                                    />
                                ) : (
                                    <h2
                                        onClick={() => startEditing(board)}
                                        className="text-lg font-semibold text-slate-900 dark:text-white cursor-pointer hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                                        title="Click to edit"
                                    >
                                        {board.title}
                                    </h2>
                                )}
                                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                                    Created {new Date(board.createdAt).toLocaleDateString()}
                                </p>
                                <div className="mt-4 flex items-center justify-between">
                                    <Link
                                        to={`/boards/${board._id}`}
                                        className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors cursor-pointer"
                                    >
                                        Open board →
                                    </Link>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeleteBoard(board._id, board.title);
                                        }}
                                        className="text-sm text-slate-400 hover:text-red-500 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer px-2 py-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {/* Create Board Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-md mx-4 p-6">
                        <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-6">Create New Board</h2>
                        <form onSubmit={handleCreateBoard} className="space-y-5">
                            <label className="block">
                                <span className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Board Title</span>
                                <input
                                    type="text"
                                    value={newBoard.title}
                                    onChange={(e) => setNewBoard((prev) => ({ ...prev, title: e.target.value }))}
                                    className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors placeholder:text-slate-400 dark:placeholder:text-slate-500"
                                    placeholder="e.g., Project Tasks"
                                    autoFocus
                                    required
                                />
                            </label>

                            <div>
                                <span className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3 block">Board Color</span>
                                <div className="flex flex-wrap gap-2">
                                    {BOARD_COLORS.map((color) => (
                                        <button
                                            key={color.value}
                                            type="button"
                                            onClick={() => setNewBoard((prev) => ({ ...prev, color: color.value }))}
                                            className={`w-10 h-10 rounded-lg transition-all cursor-pointer ${newBoard.color === color.value ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white' : 'hover:scale-105'
                                                }`}
                                            style={{ backgroundColor: color.value }}
                                            title={color.name}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 rounded-lg border border-slate-300 dark:border-slate-600 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={creating || !newBoard.title.trim()}
                                    className="flex-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                >
                                    {creating ? 'Creating...' : 'Create Board'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Confirm Delete Board Dialog */}
            <ConfirmDialog
                isOpen={confirmDialog.isOpen}
                title="Delete Board"
                message={`Are you sure you want to delete "${confirmDialog.boardTitle}"? All lists and cards in this board will be permanently deleted.`}
                onConfirm={confirmDeleteBoard}
                onCancel={() => setConfirmDialog({ isOpen: false, boardId: null, boardTitle: '' })}
                confirmText="Delete Board"
            />
        </section>
    );
}
