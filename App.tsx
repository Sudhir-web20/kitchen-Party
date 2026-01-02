
import React, { useState, useEffect, useRef } from 'react';
import { RoomState, User, Recipe } from './types';
import { RoomConnection } from './services/roomService';
import { generateRecipes } from './services/geminiService';
import { 
  Plus, 
  Users, 
  ChefHat, 
  Trash2, 
  ThumbsUp, 
  ThumbsDown, 
  Loader2, 
  ArrowRight,
  CookingPot,
  Sparkles,
  Share2,
  Bell,
  X,
  UserPlus,
  MessageSquare
} from 'lucide-react';

interface Notification {
  id: string;
  message: string;
  type: 'info' | 'success';
}

const getRandomColor = () => {
  const colors = ['bg-red-400', 'bg-blue-400', 'bg-green-400', 'bg-yellow-400', 'bg-purple-400', 'bg-pink-400', 'bg-orange-400'];
  return colors[Math.floor(Math.random() * colors.length)];
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [roomId, setRoomId] = useState<string>('');
  const [roomState, setRoomState] = useState<RoomState | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  
  const roomConnRef = useRef<RoomConnection | null>(null);
  const lastStateRef = useRef<RoomState | null>(null);

  // Persistence of user and auto-join from URL
  useEffect(() => {
    const savedUser = localStorage.getItem('pp_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }

    const urlParams = new URLSearchParams(window.location.search);
    const roomFromUrl = urlParams.get('room');
    if (roomFromUrl) {
      setRoomId(roomFromUrl.toUpperCase());
    }
  }, []);

  const addNotification = (message: string, type: 'info' | 'success' = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4000);
  };

  // Watch for state changes to trigger notifications
  useEffect(() => {
    if (!roomState) return;

    if (lastStateRef.current) {
      // New recipes generated
      if (roomState.recipes.length > lastStateRef.current.recipes.length) {
        addNotification("Chef Gemini just served 4 new recipes! 👨‍🍳", "success");
      }

      // New vote detected
      const totalVotes = (r: Recipe[]) => r.reduce((acc, curr) => acc + curr.votes.likes + curr.votes.dislikes, 0);
      if (totalVotes(roomState.recipes) > totalVotes(lastStateRef.current.recipes)) {
        addNotification("New feedback recorded in the kitchen! 🗳️");
      }
      
      // New user joined
      if (roomState.users.length > lastStateRef.current.users.length) {
        const newUser = roomState.users[roomState.users.length - 1];
        if (newUser.id !== user?.id) {
          addNotification(`${newUser.name} joined the Pantry Party! 👋`, "success");
        }
      }
    }
    lastStateRef.current = roomState;
  }, [roomState, user?.id]);

  const handleJoinRoom = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!roomId.trim()) return;

    let currentUser = user;
    if (!currentUser) {
      const name = prompt('Enter your chef name:') || `Chef ${Math.floor(Math.random() * 1000)}`;
      currentUser = { id: Math.random().toString(36).substr(2, 9), name, color: getRandomColor() };
      setUser(currentUser);
      localStorage.setItem('pp_user', JSON.stringify(currentUser));
    }

    setIsConnecting(true);
    const conn = new RoomConnection(roomId, currentUser, (newState) => {
      setRoomState(newState);
    });
    roomConnRef.current = conn;
    setIsConnecting(false);
  };

  const handleAddIngredient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || !roomConnRef.current || !user) return;
    roomConnRef.current.dispatch({ 
      type: 'ADD_INGREDIENT', 
      ingredient: inputValue.trim(), 
      userId: user.id 
    });
    setInputValue('');
  };

  const handleRemoveIngredient = (index: number) => {
    roomConnRef.current?.dispatch({ type: 'REMOVE_INGREDIENT', index });
  };

  const handleGenerate = async () => {
    if (!roomState || roomState.ingredients.length < 2) {
      alert("Add at least 2 ingredients to start the party!");
      return;
    }
    setIsGenerating(true);
    try {
      const recipes = await generateRecipes(roomState.ingredients);
      roomConnRef.current?.dispatch({ type: 'SET_RECIPES', recipes });
    } catch (err) {
      alert("Recipe generation failed. Check your API key.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleVote = (recipeId: string, voteType: 'like' | 'dislike') => {
    if (!user) return;
    const comment = prompt(`Why do you ${voteType === 'like' ? 'love' : 'dislike'} this? (Optional)`);
    roomConnRef.current?.dispatch({ 
      type: 'VOTE', 
      recipeId, 
      voteType, 
      userId: user.id, 
      comment: comment || undefined 
    });
  };

  const handleReset = () => {
    roomConnRef.current?.dispatch({ type: 'RESET_PANTRY' });
  };

  const handleShare = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('room', roomId);
    navigator.clipboard.writeText(url.toString());
    addNotification("Invite link copied! Send it to your friends. 📋", "success");
  };

  if (!roomState) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-red-100 via-white to-orange-50">
        <div className="max-w-md w-full glass-card rounded-3xl p-8 shadow-2xl border border-white/40">
          <div className="flex flex-col items-center mb-8">
            <div className="w-20 h-20 bg-red-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-red-200 animate-bounce">
              <ChefHat className="text-white w-12 h-12" />
            </div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tight">Pantry Party</h1>
            <p className="text-gray-500 mt-2 font-medium">Collaborative cooking for friends.</p>
          </div>

          <form onSubmit={handleJoinRoom} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Room Code (Hidden for security)</label>
              <input 
                type="password" 
                value={roomId}
                onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                placeholder="••••••••"
                className="w-full px-5 py-4 rounded-2xl border-2 border-gray-100 focus:border-red-600 focus:ring-0 transition-all outline-none text-lg font-bold tracking-widest text-gray-900 placeholder:font-normal placeholder:tracking-normal placeholder:text-gray-300"
                required
              />
            </div>
            <button 
              type="submit"
              disabled={isConnecting}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-red-100 hover:shadow-red-200 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {isConnecting ? <Loader2 className="animate-spin" /> : <><span>Enter Kitchen</span> <ArrowRight size={20} /></>}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-100">
            <p className="text-xs text-center text-gray-400 leading-relaxed uppercase tracking-widest font-bold">
              Shared room logic powered by real-time sync
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Notifications Portal */}
      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] flex flex-col items-center space-y-2 w-full max-w-sm px-4">
        {notifications.map(n => (
          <div 
            key={n.id} 
            className={`flex items-center justify-between w-full px-4 py-3 rounded-2xl shadow-xl border animate-in slide-in-from-top-4 duration-300 ${n.type === 'success' ? 'bg-red-600 text-white border-red-500' : 'bg-gray-900 text-white border-gray-800'}`}
          >
            <div className="flex items-center gap-3">
              <Bell size={18} className="text-red-300" />
              <p className="text-sm font-bold tracking-tight">{n.message}</p>
            </div>
            <button onClick={() => setNotifications(prev => prev.filter(x => x.id !== n.id))}>
              <X size={16} />
            </button>
          </div>
        ))}
      </div>

      <header className="sticky top-0 z-50 glass-card border-b border-gray-200/50 px-4 md:px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-red-600 p-2 rounded-lg text-white">
              <ChefHat size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Pantry Party</h2>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded inline-block uppercase tracking-wider">Kitchen ID: {roomState.id}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden md:flex -space-x-2">
              {roomState.users.map((u) => (
                <div 
                  key={u.id} 
                  title={u.name}
                  className={`w-10 h-10 rounded-full border-2 border-white ${u.color} flex items-center justify-center text-white font-bold text-xs ring-2 ring-transparent hover:ring-red-600 cursor-default transition-all`}
                >
                  {u.name.charAt(0).toUpperCase()}
                </div>
              ))}
            </div>
            <button 
              onClick={handleShare}
              className="bg-red-600 text-white p-2.5 rounded-xl hover:bg-red-700 transition-all shadow-md flex items-center gap-2"
            >
              <Share2 size={18} />
              <span className="hidden sm:inline text-xs font-bold uppercase tracking-wider">Invite</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <div className="lg:col-span-4 space-y-6">
            <section className="bg-white rounded-3xl p-6 shadow-sm border border-red-100 bg-gradient-to-br from-white to-red-50/30">
              <h3 className="text-sm font-black text-red-600 uppercase tracking-widest mb-4 flex items-center gap-2">
                <UserPlus size={18} />
                Bring Your Friends
              </h3>
              <p className="text-xs text-gray-500 mb-4 font-medium">Share this link with your kitchen crew so they can help list ingredients!</p>
              <button 
                onClick={handleShare}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-red-100"
              >
                <Share2 size={18} />
                Copy Party Link
              </button>
            </section>

            <section className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                  <CookingPot className="text-red-600" size={20} />
                  Shared Fridge
                </h3>
                <span className="text-xs font-bold px-2 py-1 bg-red-50 text-red-600 rounded-lg">
                  {roomState.ingredients.length} items
                </span>
              </div>

              <form onSubmit={handleAddIngredient} className="relative mb-6">
                <input 
                  type="text" 
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Add ingredient..."
                  className="w-full pl-4 pr-12 py-3 bg-gray-50 border-2 border-gray-50 rounded-2xl focus:bg-white focus:border-red-600 outline-none transition-all font-medium text-gray-900"
                />
                <button 
                  type="submit"
                  className="absolute right-2 top-2 p-1.5 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors"
                >
                  <Plus size={20} />
                </button>
              </form>

              <div className="space-y-2 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
                {roomState.ingredients.length === 0 ? (
                  <div className="text-center py-10">
                    <p className="text-gray-400 text-sm font-medium">Empty fridge! Add some stuff.</p>
                  </div>
                ) : (
                  roomState.ingredients.map((ing, i) => (
                    <div key={i} className="group flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-transparent hover:border-gray-200 hover:bg-white transition-all">
                      <span className="font-semibold text-gray-700 capitalize">{ing}</span>
                      <button 
                        onClick={() => handleRemoveIngredient(i)}
                        className="text-gray-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {roomState.ingredients.length > 0 && (
                <div className="mt-6 pt-6 border-t border-gray-100 flex flex-col gap-3">
                  <button 
                    onClick={handleGenerate}
                    disabled={isGenerating || roomState.ingredients.length < 2}
                    className="w-full py-4 bg-red-600 text-white rounded-2xl font-black hover:bg-red-700 shadow-xl shadow-red-100 hover:shadow-red-200 transition-all flex items-center justify-center space-x-2 disabled:opacity-50 uppercase tracking-widest text-sm"
                  >
                    {isGenerating ? <Loader2 className="animate-spin" size={18} /> : <><Sparkles size={18} /> <span>Serve Recipes</span></>}
                  </button>
                  <button 
                    onClick={handleReset}
                    className="w-full py-3 bg-gray-100 text-gray-500 rounded-2xl font-bold hover:bg-red-600 hover:text-white transition-all text-xs uppercase tracking-widest"
                  >
                    Clear Pantry
                  </button>
                </div>
              )}
            </section>
          </div>

          <div className="lg:col-span-8">
            {roomState.status === 'planning' ? (
              <div className="h-full min-h-[500px] flex flex-col items-center justify-center text-center p-12 bg-white rounded-3xl border-2 border-dashed border-gray-200">
                <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-6">
                  <ChefHat className="text-red-600 w-10 h-10" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Pantry Party is Starting</h2>
                <p className="text-gray-500 max-w-md">Once your team has listed all ingredients, one of you can "Serve Recipes" to generate AI ideas!</p>
              </div>
            ) : (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-3">
                    <Sparkles className="text-red-600" /> 
                    AI Suggestions
                  </h2>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Help the team vote!</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {roomState.recipes.map((recipe) => (
                    <RecipeCard 
                      key={recipe.id} 
                      recipe={recipe} 
                      onVote={handleVote} 
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

const RecipeCard: React.FC<{
  recipe: Recipe;
  onVote: (id: string, type: 'like' | 'dislike') => void;
}> = ({ recipe, onVote }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className={`bg-white rounded-3xl shadow-sm border border-gray-100 flex flex-col transition-all overflow-hidden ${isExpanded ? 'md:col-span-2 shadow-xl ring-2 ring-red-100' : ''}`}>
      <div className="p-6 flex-1">
        <div className="flex justify-between items-start mb-2">
          <span className="px-3 py-1 bg-red-600 text-white text-[10px] font-black uppercase tracking-widest rounded-full">
            {recipe.prepTime}
          </span>
          <div className="flex space-x-2">
            <button 
              onClick={() => onVote(recipe.id, 'like')}
              className="flex items-center space-x-1 px-3 py-1.5 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors shadow-md"
            >
              <ThumbsUp size={14} />
              <span className="text-xs font-bold">{recipe.votes.likes}</span>
            </button>
            <button 
              onClick={() => onVote(recipe.id, 'dislike')}
              className="flex items-center space-x-1 px-3 py-1.5 bg-red-900 text-white rounded-full hover:bg-black transition-colors shadow-md"
            >
              <ThumbsDown size={14} />
              <span className="text-xs font-bold">{recipe.votes.dislikes}</span>
            </button>
          </div>
        </div>
        
        <h3 className="text-xl font-extrabold text-gray-900 mb-2 leading-tight">{recipe.name}</h3>
        <p className="text-gray-500 text-sm leading-relaxed mb-4">{recipe.description}</p>
        
        {isExpanded && (
          <div className="mt-6 pt-6 border-t border-gray-100 space-y-8 animate-in fade-in slide-in-from-top-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h4 className="text-xs font-black text-red-600 uppercase tracking-widest mb-3">Ingredients</h4>
                <ul className="space-y-2">
                  {recipe.ingredients.map((ing, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-900 font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-600 mt-2 shrink-0"></span>
                      {ing}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-black text-red-600 uppercase tracking-widest mb-3">Steps</h4>
                <ol className="space-y-3">
                  {recipe.instructions.map((step, i) => (
                    <li key={i} className="flex gap-3 text-sm text-gray-900 leading-snug font-medium">
                      <span className="font-black text-red-600 tabular-nums">0{i+1}</span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* Comments Section */}
            <div className="bg-gray-50 rounded-2xl p-6">
              <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <MessageSquare size={14} />
                Kitchen Feedback
              </h4>
              {recipe.comments && recipe.comments.length > 0 ? (
                <div className="space-y-3">
                  {recipe.comments.map((comment, i) => (
                    <div key={i} className="bg-white p-3 rounded-xl shadow-sm border border-gray-100 animate-in slide-in-from-left-2 duration-300" style={{ animationDelay: `${i * 100}ms` }}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-black text-gray-900">{comment.userName}</span>
                        <div className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${comment.voteType === 'like' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {comment.voteType === 'like' ? 'Chef Loves' : 'Chef Passes'}
                        </div>
                      </div>
                      <p className="text-sm text-gray-700 font-medium">{comment.text}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-400 text-center py-4 font-medium italic">No comments yet. Vote to add your chef's opinion!</p>
              )}
            </div>
          </div>
        )}
      </div>
      
      <button 
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full py-4 bg-red-600 border-t border-red-700 text-xs font-black text-white hover:bg-red-700 transition-all uppercase tracking-widest"
      >
        {isExpanded ? 'Collapse Recipe' : 'View Chef Notes'}
      </button>
    </div>
  );
};

export default App;
