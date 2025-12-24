import { useState, useEffect, memo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import api from '../api/client';
import { useTheme } from '../context/ThemeContext';

// Board color options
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

// Card color options
const CARD_COLORS = [
    { name: 'None', value: null },
    { name: 'Red', value: '#fee2e2' },
    { name: 'Orange', value: '#ffedd5' },
    { name: 'Yellow', value: '#fef9c3' },
    { name: 'Green', value: '#dcfce7' },
    { name: 'Blue', value: '#dbeafe' },
    { name: 'Purple', value: '#ede9fe' },
    { name: 'Pink', value: '#fce7f3' },
    { name: 'Teal', value: '#ccfbf1' },
];

// Dark mode card colors
const CARD_COLORS_DARK = [
    { name: 'None', value: null },
    { name: 'Red', value: '#450a0a' },
    { name: 'Orange', value: '#431407' },
    { name: 'Yellow', value: '#422006' },
    { name: 'Green', value: '#052e16' },
    { name: 'Blue', value: '#172554' },
    { name: 'Purple', value: '#2e1065' },
    { name: 'Pink', value: '#500724' },
    { name: 'Teal', value: '#042f2e' },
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

export default function BoardPage() {
    const { boardId } = useParams();

    const [board, setBoard] = useState(null);
    const [lists, setLists] = useState([]);
    const [cards, setCards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // New list form state
    const [newListTitle, setNewListTitle] = useState('');
    const [addingList, setAddingList] = useState(false);

    // Settings state
    const [showSettings, setShowSettings] = useState(false);
    const [editBoard, setEditBoard] = useState({ title: '', color: '' });

    // Confirm dialog state
    const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, listId: null });

    // Fetch board data on mount
    useEffect(() => {
        fetchBoardData();
    }, [boardId]);

    const fetchBoardData = async () => {
        try {
            setLoading(true);
            const [boardData, listsData, cardsData] = await Promise.all([
                api.getBoard(boardId),
                api.getLists(boardId),
                api.getCards(boardId),
            ]);
            setBoard(boardData.board);
            setLists((listsData.lists || []).sort((a, b) => a.position - b.position));
            setCards(cardsData.cards || []);
        } catch (err) {
            setError(err.message || 'Failed to load board');
        } finally {
            setLoading(false);
        }
    };

    // Helper to compare listIds
    const listIdMatches = (cardListId, listId) => {
        const cardListIdStr = typeof cardListId === 'object' ? cardListId.toString() : cardListId;
        const listIdStr = typeof listId === 'object' ? listId.toString() : listId;
        return cardListIdStr === listIdStr;
    };

    // Handle drag end
    const handleDragEnd = async (result) => {
        const { destination, source, draggableId, type } = result;

        // Dropped outside a droppable area
        if (!destination) return;

        // Dropped in same position
        if (
            destination.droppableId === source.droppableId &&
            destination.index === source.index
        ) {
            return;
        }

        if (type === 'LIST') {
            // Reorder lists
            const newLists = Array.from(lists);
            const [removed] = newLists.splice(source.index, 1);
            newLists.splice(destination.index, 0, removed);

            // Update positions for all lists
            const reorderedLists = newLists.map((list, index) => ({
                ...list,
                position: index,
            }));

            // Update local state immediately
            setLists(reorderedLists);

            // Call API
            try {
                await api.reorderList(boardId, draggableId, destination.index);
            } catch (err) {
                // Revert on error
                fetchBoardData();
                setError(err.message || 'Failed to reorder list');
            }
        } else if (type === 'CARD') {
            // Move card
            const sourceListId = source.droppableId;
            const destListId = destination.droppableId;

            // Find the card
            const card = cards.find((c) => c._id === draggableId);
            if (!card) return;

            // Get cards in source and destination lists
            const sourceCards = cards
                .filter((c) => listIdMatches(c.listId, sourceListId))
                .sort((a, b) => a.position - b.position);
            const destCards = sourceListId === destListId
                ? sourceCards
                : cards.filter((c) => listIdMatches(c.listId, destListId)).sort((a, b) => a.position - b.position);

            // Remove card from source
            const newSourceCards = sourceCards.filter((c) => c._id !== draggableId);

            // Insert card into destination
            let newDestCards;
            if (sourceListId === destListId) {
                // Same list - just reorder
                newDestCards = [...newSourceCards];
                newDestCards.splice(destination.index, 0, { ...card, listId: destListId });
            } else {
                // Different list - insert into dest
                newDestCards = [...destCards];
                newDestCards.splice(destination.index, 0, { ...card, listId: destListId });
            }

            // Update positions for destination list cards
            const updatedDestCards = newDestCards.map((c, index) => ({
                ...c,
                position: index,
            }));

            // Update positions for source list cards (if different list)
            const updatedSourceCards = sourceListId !== destListId
                ? newSourceCards.map((c, index) => ({ ...c, position: index }))
                : [];

            // Create new cards array
            const otherCards = cards.filter(
                (c) => !listIdMatches(c.listId, sourceListId) && !listIdMatches(c.listId, destListId)
            );

            const newCards = sourceListId === destListId
                ? [...otherCards, ...updatedDestCards]
                : [...otherCards, ...updatedSourceCards, ...updatedDestCards];

            // Update local state immediately
            setCards(newCards);

            // Call API
            try {
                await api.moveCard(boardId, draggableId, destListId, destination.index);
            } catch (err) {
                // Revert on error
                fetchBoardData();
                setError(err.message || 'Failed to move card');
            }
        }
    };

    // Add new list
    const handleAddList = async (e) => {
        e.preventDefault();
        if (!newListTitle.trim()) return;

        try {
            setAddingList(true);
            const data = await api.createList(boardId, { title: newListTitle });
            setLists((prev) => [...prev, data.list]);
            setNewListTitle('');
        } catch (err) {
            setError(err.message || 'Failed to create list');
        } finally {
            setAddingList(false);
        }
    };

    // Delete list
    const handleDeleteList = (listId) => {
        setConfirmDialog({ isOpen: true, listId });
    };

    const confirmDeleteList = async () => {
        const listId = confirmDialog.listId;
        setConfirmDialog({ isOpen: false, listId: null });

        try {
            await api.deleteList(boardId, listId);
            setLists((prev) => prev.filter((l) => l._id !== listId));
            setCards((prev) => prev.filter((c) => !listIdMatches(c.listId, listId)));
        } catch (err) {
            setError(err.message || 'Failed to delete list');
        }
    };

    // Handle card added
    const handleCardAdd = (newCard) => {
        setCards((prev) => [...prev, newCard]);
    };

    // Handle card deleted
    const handleDeleteCard = (cardId) => {
        setCards((prev) => prev.filter((c) => c._id !== cardId));
    };

    // Handle card updated
    const handleUpdateCard = (updatedCard) => {
        setCards((prev) =>
            prev.map((c) => (c._id === updatedCard._id ? updatedCard : c))
        );
    };

    // Handle list updated
    const handleListUpdate = (updatedList) => {
        setLists((prev) =>
            prev.map((l) => (l._id === updatedList._id ? updatedList : l))
        );
    };

    // Update board title and color
    const handleUpdateBoard = async () => {
        if (!editBoard.title.trim()) return;

        try {
            const data = await api.updateBoard(boardId, {
                title: editBoard.title,
                color: editBoard.color,
            });
            setBoard(data.board);
            setShowSettings(false);
        } catch (err) {
            setError(err.message || 'Failed to update board');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[calc(100vh-200px)]">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-white border-t-transparent"></div>
            </div>
        );
    }

    if (error && !board) {
        return (
            <div className="text-center py-12 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm rounded-2xl shadow-xl max-w-md mx-auto">
                <p className="text-red-600 dark:text-red-400 mb-4 font-medium">{error}</p>
                <Link to="/boards" className="text-purple-600 dark:text-purple-400 hover:text-pink-600 dark:hover:text-pink-400 font-semibold cursor-pointer">
                    ← Back to boards
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-[calc(100vh-150px)]">
            {/* Board Header */}
            <div className="mb-6 flex items-center justify-between bg-white dark:bg-slate-800 rounded-xl px-4 py-3 shadow-sm border border-slate-200 dark:border-slate-700">
                <div className="flex items-center gap-4">
                    <Link to="/boards" className="text-slate-500 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors cursor-pointer font-medium">
                        ← Boards
                    </Link>
                    <button
                        onClick={() => {
                            setEditBoard({ title: board?.title || '', color: board?.color || '#3b82f6' });
                            setShowSettings(true);
                        }}
                        className="w-8 h-8 rounded-lg hover:ring-2 hover:ring-offset-2 hover:ring-purple-400 transition-all cursor-pointer shadow-md"
                        style={{ backgroundColor: board?.color || '#3b82f6' }}
                    />
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{board?.title}</h1>
                </div>
                <button
                    onClick={() => {
                        setEditBoard({ title: board?.title || '', color: board?.color || '#3b82f6' });
                        setShowSettings(true);
                    }}
                    className="text-slate-500 dark:text-slate-400 hover:text-purple-600 dark:hover:text-purple-400 text-sm flex items-center gap-1 cursor-pointer px-3 py-1.5 rounded-lg hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-all"
                >
                    ⚙️ Settings
                </button>
            </div>

            {error && (
                <div className="mb-4 rounded-lg bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 p-3 text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                    <span>⚠️</span> {error}
                    <button onClick={() => setError('')} className="ml-auto font-medium hover:underline cursor-pointer">
                        Dismiss
                    </button>
                </div>
            )}

            {/* Kanban Board */}
            <DragDropContext onDragEnd={handleDragEnd}>
                <Droppable droppableId="board" direction="horizontal" type="LIST">
                    {(provided) => (
                        <div
                            ref={provided.innerRef}
                            {...provided.droppableProps}
                            className="flex gap-4 pb-4 overflow-x-auto"
                            style={{
                                minHeight: '500px',
                            }}
                        >
                            {lists.map((list, index) => (
                                <Draggable key={list._id} draggableId={list._id} index={index}>
                                    {(provided, snapshot) => (
                                        <div
                                            ref={provided.innerRef}
                                            {...provided.draggableProps}
                                            style={{
                                                ...provided.draggableProps.style,
                                                transition: snapshot.isDropAnimating
                                                    ? 'all 0.05s ease-out'
                                                    : provided.draggableProps.style?.transition,
                                            }}
                                            className="w-72 flex-shrink-0"
                                        >
                                            <ListColumn
                                                list={list}
                                                cards={cards
                                                    .filter((c) => listIdMatches(c.listId, list._id))
                                                    .sort((a, b) => a.position - b.position)}
                                                boardId={boardId}
                                                onDelete={() => handleDeleteList(list._id)}
                                                onCardAdd={handleCardAdd}
                                                onCardDelete={handleDeleteCard}
                                                onCardUpdate={handleUpdateCard}
                                                onListUpdate={handleListUpdate}
                                                dragHandleProps={provided.dragHandleProps}
                                                setError={setError}
                                            />
                                        </div>
                                    )}
                                </Draggable>
                            ))}
                            {provided.placeholder}

                            {/* Add list form */}
                            <div className="flex-shrink-0 w-72">
                                <form
                                    onSubmit={handleAddList}
                                    className="bg-slate-100 dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700"
                                >
                                    <input
                                        type="text"
                                        value={newListTitle}
                                        onChange={(e) => setNewListTitle(e.target.value)}
                                        placeholder="+ Add a list"
                                        className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
                                    />
                                    {newListTitle && (
                                        <div className="mt-3 flex gap-2">
                                            <button
                                                type="submit"
                                                disabled={addingList}
                                                className="rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 cursor-pointer"
                                            >
                                                {addingList ? 'Adding...' : 'Add List'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setNewListTitle('')}
                                                className="text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 px-2 cursor-pointer"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    )}
                                </form>
                            </div>
                        </div>
                    )}
                </Droppable>
            </DragDropContext>

            {/* Confirm Delete List Dialog */}
            <ConfirmDialog
                isOpen={confirmDialog.isOpen}
                title="Delete List"
                message="Are you sure you want to delete this list and all its cards? This action cannot be undone."
                onConfirm={confirmDeleteList}
                onCancel={() => setConfirmDialog({ isOpen: false, listId: null })}
                confirmText="Delete List"
            />

            {/* Board Settings Modal */}
            {showSettings && (
                <div className="fixed inset-0 flex items-center justify-center z-50">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-6 max-w-sm w-full z-10">
                        <div className="flex items-center gap-3 mb-6">
                            <span className="text-2xl">⚙️</span>
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Board Settings</h2>
                        </div>
                        <div className="mb-5">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                                📝 Board Title
                            </label>
                            <input
                                type="text"
                                value={editBoard.title}
                                onChange={(e) => setEditBoard({ ...editBoard, title: e.target.value })}
                                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                            />
                        </div>
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                                🎨 Board Color
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {BOARD_COLORS.map((color) => (
                                    <button
                                        key={color.value}
                                        type="button"
                                        onClick={() => setEditBoard({ ...editBoard, color: color.value })}
                                        className={`w-10 h-10 rounded-lg transition-all cursor-pointer ${editBoard.color === color.value
                                            ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white scale-110'
                                            : 'hover:scale-105'
                                            }`}
                                        style={{ backgroundColor: color.value }}
                                        title={color.name}
                                    />
                                ))}
                            </div>
                        </div>
                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => setShowSettings(false)}
                                className="rounded-xl bg-slate-100 dark:bg-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 cursor-pointer transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleUpdateBoard}
                                className="rounded-xl bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-sm font-medium text-white cursor-pointer transition-colors"
                            >
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// List Column Component
const ListColumn = memo(function ListColumn({
    list,
    cards,
    boardId,
    onDelete,
    onCardAdd,
    onCardDelete,
    onCardUpdate,
    onListUpdate,
    dragHandleProps,
    setError,
}) {
    const [newCardTitle, setNewCardTitle] = useState('');
    const [addingCard, setAddingCard] = useState(false);
    const [showAddCard, setShowAddCard] = useState(false);
    const [editingTitle, setEditingTitle] = useState(false);
    const [listTitle, setListTitle] = useState(list.title);

    const handleTitleSave = async () => {
        if (!listTitle.trim() || listTitle === list.title) {
            setEditingTitle(false);
            setListTitle(list.title);
            return;
        }
        try {
            const data = await api.updateList(boardId, list._id, { title: listTitle });
            onListUpdate(data.list);
            setEditingTitle(false);
        } catch (err) {
            setError(err.message || 'Failed to update list');
            setListTitle(list.title);
        }
    };

    const handleAddCard = async (e) => {
        e.preventDefault();
        if (!newCardTitle.trim()) return;

        try {
            setAddingCard(true);
            const data = await api.createCard(boardId, {
                listId: list._id,
                title: newCardTitle,
            });
            onCardAdd(data.card);
            setNewCardTitle('');
            setShowAddCard(false);
        } catch (err) {
            setError(err.message || 'Failed to create card');
        } finally {
            setAddingCard(false);
        }
    };

    // Count completed cards
    const completedCount = cards.filter(c => c.completed).length;

    return (
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 flex flex-col shadow-sm border border-slate-200 dark:border-slate-700">
            {/* List Header */}
            <div
                {...dragHandleProps}
                className="flex items-start gap-2 mb-3 cursor-grab active:cursor-grabbing flex-shrink-0"
            >
                {editingTitle ? (
                    <textarea
                        value={listTitle}
                        onChange={(e) => setListTitle(e.target.value)}
                        onBlur={handleTitleSave}
                        onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleTitleSave()}
                        className="font-semibold text-slate-800 dark:text-white bg-white dark:bg-slate-700 rounded-lg px-3 py-2 border-2 border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500 flex-1 min-w-0 resize-none break-words"
                        autoFocus
                        rows={Math.max(1, Math.ceil(listTitle.length / 20))}
                    />
                ) : (
                    <h3
                        onClick={() => setEditingTitle(true)}
                        className="font-bold text-slate-800 dark:text-white hover:bg-white/70 dark:hover:bg-slate-700/70 rounded-lg px-3 py-2 cursor-grab transition-colors flex-1 min-w-0 break-words"
                    >
                        {list.title}
                    </h3>
                )}
                <div className="flex items-center flex-shrink-0">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 rounded-full px-2 py-1">
                        {completedCount}/{cards.length}
                    </span>
                    <button
                        onClick={onDelete}
                        className="text-slate-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 text-sm ml-2 p-1.5 rounded-lg transition-all cursor-pointer"
                    >
                        🗑️
                    </button>
                </div>
            </div>

            {/* Cards */}
            <Droppable droppableId={list._id} type="CARD">
                {(provided, snapshot) => (
                    <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`flex-1 space-y-3 min-h-[50px] pr-1 ${snapshot.isDraggingOver ? 'bg-slate-100 dark:bg-slate-700/50 rounded-lg p-2' : ''
                            }`}
                    >
                        {cards.length === 0 && !snapshot.isDraggingOver && (
                            <p className="text-sm text-slate-400 dark:text-slate-500 text-center py-6 italic">
                                No cards yet
                            </p>
                        )}
                        {cards.map((card, index) => (
                            <Draggable key={card._id} draggableId={card._id} index={index}>
                                {(provided, snapshot) => (
                                    <div
                                        ref={provided.innerRef}
                                        {...provided.draggableProps}
                                        {...provided.dragHandleProps}
                                        style={{
                                            ...provided.draggableProps.style,
                                            transition: snapshot.isDropAnimating
                                                ? 'all 0.05s ease-out'
                                                : provided.draggableProps.style?.transition,
                                        }}
                                    >
                                        <CardItem
                                            card={card}
                                            boardId={boardId}
                                            onDelete={() => onCardDelete(card._id)}
                                            onUpdate={onCardUpdate}
                                            isDragging={snapshot.isDragging}
                                            setError={setError}
                                        />
                                    </div>
                                )}
                            </Draggable>
                        ))}
                        {provided.placeholder}
                    </div>
                )}
            </Droppable>

            {/* Add Card Form */}
            {showAddCard ? (
                <form onSubmit={handleAddCard} className="mt-3">
                    <textarea
                        value={newCardTitle}
                        onChange={(e) => setNewCardTitle(e.target.value)}
                        placeholder="Enter card title..."
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
                        rows={2}
                        autoFocus
                    />
                    <div className="mt-3 flex gap-2">
                        <button
                            type="submit"
                            disabled={addingCard || !newCardTitle.trim()}
                            className="rounded-lg bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 cursor-pointer transition-colors"
                        >
                            {addingCard ? 'Adding...' : 'Add Card'}
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setShowAddCard(false);
                                setNewCardTitle('');
                            }}
                            className="text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 px-2 cursor-pointer"
                        >
                            ✕
                        </button>
                    </div>
                </form>
            ) : (
                <button
                    onClick={() => setShowAddCard(true)}
                    className="mt-3 w-full text-left text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg px-3 py-2 transition-colors cursor-pointer font-medium"
                >
                    + Add a card
                </button>
            )}
        </div>
    );
});

// Card Item Component
const CardItem = memo(function CardItem({ card, boardId, onDelete, onUpdate, isDragging, setError }) {
    const { darkMode } = useTheme();
    const [editing, setEditing] = useState(false);
    const [editTitle, setEditTitle] = useState(card.title);
    const [editDescription, setEditDescription] = useState(card.description || '');
    const [editColor, setEditColor] = useState(card.color || null);
    const [saving, setSaving] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    // Use appropriate color mode based on theme
    const colorOptions = darkMode ? CARD_COLORS_DARK : CARD_COLORS;

    const handleSave = async () => {
        if (!editTitle.trim()) return;

        try {
            setSaving(true);
            const data = await api.updateCard(boardId, card._id, {
                title: editTitle,
                description: editDescription,
                color: editColor,
            });
            onUpdate(data.card);
            setEditing(false);
        } catch (err) {
            setError(err.message || 'Failed to update card');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        setShowDeleteConfirm(false);
        try {
            await api.deleteCard(boardId, card._id);
            onDelete();
        } catch (err) {
            setError(err.message || 'Failed to delete card');
        }
    };

    const handleToggleComplete = async (e) => {
        e.stopPropagation();
        try {
            const data = await api.updateCard(boardId, card._id, {
                completed: !card.completed,
            });
            onUpdate(data.card);
        } catch (err) {
            setError(err.message || 'Failed to update card');
        }
    };

    if (editing) {
        return (
            <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-lg border-2 border-purple-300 dark:border-purple-600">
                <textarea
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white px-3 py-2 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none break-words"
                    placeholder="Card title"
                    autoFocus
                    rows={Math.max(1, Math.ceil(editTitle.length / 30))}
                />
                <textarea
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    placeholder="Add description..."
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                    rows={2}
                />

                {/* Color picker */}
                <div className="mt-3">
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">🎨 Card Color</label>
                    <div className="flex flex-wrap gap-2">
                        {colorOptions.map((color) => (
                            <button
                                key={color.name}
                                type="button"
                                onClick={() => setEditColor(color.value)}
                                className={`w-7 h-7 rounded-lg transition-all cursor-pointer ${editColor === color.value
                                    ? 'ring-2 ring-offset-1 ring-purple-500 scale-110'
                                    : 'hover:scale-105'
                                    } ${!color.value ? 'border-2 border-dashed border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700' : ''}`}
                                style={color.value ? { backgroundColor: color.value } : {}}
                                title={color.name}
                            >
                                {!color.value && <span className="text-xs text-slate-400 dark:text-slate-500">✕</span>}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="mt-4 flex gap-2 items-center">
                    <button
                        onClick={handleSave}
                        disabled={saving || !editTitle.trim()}
                        className="rounded-lg bg-indigo-600 hover:bg-indigo-700 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50 cursor-pointer"
                    >
                        {saving ? 'Saving...' : 'Save'}
                    </button>
                    <button
                        onClick={() => {
                            setEditing(false);
                            setEditTitle(card.title);
                            setEditDescription(card.description || '');
                            setEditColor(card.color || null);
                        }}
                        className="text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 text-xs px-2 py-1 cursor-pointer"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => setShowDeleteConfirm(true)}
                        className="ml-auto text-red-400 hover:text-red-600 dark:hover:text-red-400 text-xs px-2 py-1 cursor-pointer hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                    >
                        🗑️ Delete
                    </button>
                </div>

                {/* Delete Card Confirm Dialog */}
                <ConfirmDialog
                    isOpen={showDeleteConfirm}
                    title="Delete Card"
                    message="Are you sure you want to delete this card? This action cannot be undone."
                    onConfirm={handleDelete}
                    onCancel={() => setShowDeleteConfirm(false)}
                    confirmText="Delete Card"
                />
            </div>
        );
    }

    return (
        <div
            className={`relative bg-white dark:bg-slate-800 rounded-xl p-4 shadow-md hover:shadow-lg cursor-pointer transition-all overflow-hidden ${isDragging ? 'shadow-2xl rotate-2 scale-105' : 'hover:-translate-y-0.5'
                } ${card.completed ? 'opacity-70' : ''}`}
            style={card.color ? { backgroundColor: card.color } : {}}
        >
            {/* Color stripe at top if card has color */}
            {card.color && (
                <div
                    className="absolute top-0 left-0 right-0 h-1 rounded-t-xl"
                    style={{ backgroundColor: card.color, filter: 'brightness(0.8)' }}
                />
            )}

            <div className="flex items-start gap-3">
                {/* Checkbox for complete/incomplete */}
                <button
                    onClick={handleToggleComplete}
                    className={`checkbox-complete mt-0.5 flex-shrink-0 ${card.completed ? 'bg-emerald-500 border-transparent' : ''}`}
                    title={card.completed ? 'Mark incomplete' : 'Mark complete'}
                >
                    {card.completed && <span className="text-white text-xs font-bold">✓</span>}
                </button>

                <div className="flex-1 min-w-0" onClick={() => setEditing(true)}>
                    <p className={`text-sm font-medium break-words ${card.completed ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-800 dark:text-white'}`}>
                        {card.title}
                    </p>
                    {card.description && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 break-words">{card.description}</p>
                    )}
                    {card.labels && card.labels.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-3">
                            {card.labels.map((label, i) => (
                                <span
                                    key={i}
                                    className="px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300"
                                >
                                    {label}
                                </span>
                            ))}
                        </div>
                    )}
                    {card.dueDate && (
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-3 flex items-center gap-1">
                            <span>📅</span> Due: {new Date(card.dueDate).toLocaleDateString()}
                        </p>
                    )}
                </div>
            </div>

            {/* Completed badge */}
            {card.completed && (
                <div className="absolute top-2 right-2">
                    <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-0.5 rounded-full">
                        Done
                    </span>
                </div>
            )}
        </div>
    );
});
