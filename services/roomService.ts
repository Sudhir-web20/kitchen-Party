
import { RoomState, RoomAction, User } from "../types";

// Using BroadcastChannel to simulate WebSockets between browser tabs/windows
export class RoomConnection {
  private channel: BroadcastChannel;
  private onUpdate: (state: RoomState) => void;
  private state: RoomState;

  constructor(roomId: string, initialUser: User, onUpdate: (state: RoomState) => void) {
    this.channel = new BroadcastChannel(`pantry-party-room-${roomId}`);
    this.onUpdate = onUpdate;
    
    // Default initial state
    this.state = {
      id: roomId,
      hostId: initialUser.id,
      users: [initialUser],
      ingredients: [],
      recipes: [],
      status: 'planning'
    };

    this.channel.onmessage = (event) => {
      const action: RoomAction = event.data;
      this.handleAction(action, false);
    };

    // Broadcast initial state to anyone already in the room
    this.broadcast({ type: 'JOIN_ROOM', user: initialUser });
  }

  private broadcast(action: RoomAction) {
    this.channel.postMessage(action);
  }

  public dispatch(action: RoomAction) {
    this.handleAction(action, true);
  }

  private handleAction(action: RoomAction, isLocal: boolean) {
    let newState = { ...this.state };

    switch (action.type) {
      case 'SET_STATE':
        newState = action.state;
        break;
      case 'JOIN_ROOM':
        if (!newState.users.find(u => u.id === action.user.id)) {
          newState.users = [...newState.users, action.user];
        }
        // If we are the existing users, we should respond with the current state to the newcomer
        if (isLocal) this.broadcast({ type: 'SET_STATE', state: newState });
        break;
      case 'ADD_INGREDIENT':
        newState.ingredients = [...newState.ingredients, action.ingredient];
        break;
      case 'REMOVE_INGREDIENT':
        newState.ingredients = newState.ingredients.filter((_, i) => i !== action.index);
        break;
      case 'SET_RECIPES':
        newState.recipes = action.recipes;
        newState.status = 'deciding';
        break;
      case 'VOTE':
        newState.recipes = newState.recipes.map(r => {
          if (r.id === action.recipeId) {
            const votes = { ...r.votes };
            if (action.voteType === 'like') votes.likes += 1;
            else votes.dislikes += 1;

            const comments = [...(r.comments || [])];
            if (action.comment) {
              const user = newState.users.find(u => u.id === action.userId);
              comments.push({
                text: action.comment,
                userName: user?.name || 'Unknown Chef',
                voteType: action.voteType,
                timestamp: Date.now()
              });
            }

            return { ...r, votes, comments };
          }
          return r;
        });
        break;
      case 'RESET_PANTRY':
        newState.ingredients = [];
        newState.recipes = [];
        newState.status = 'planning';
        break;
    }

    this.state = newState;
    this.onUpdate(newState);
    
    if (isLocal) {
      this.broadcast(action);
    }
  }

  public close() {
    this.channel.close();
  }
}
