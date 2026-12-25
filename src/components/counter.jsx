
import { useReducer } from "react";

// Initial state
const initialState = {
  count: 0,
  username: "Yoge",
  status: "Ready"
};

// Reducer function
function reducer(state, action) {
  switch (action.type) {
    case "INCREASE":
      return {
        ...state,
        count: state.count + 1
      };

    case "DECREASE":
      return {
        ...state,
        count: state.count - 1
      };

    case "RESET":
      return {
        ...state,
        count: 0
      };

    case "CHANGE_STATUS":
      return {
        ...state,
        status: action.payload
      };

    default:
      return state;
  }
}

function Counter() {
  const [state, dispatch] = useReducer(
    reducer,
    initialState
  );

  return (
    <div>
      <h2>Counter: {state.count}</h2>

      <h3>Username: {state.username}</h3>

      <h3>Status: {state.status}</h3>

      <button onClick={() => dispatch({ type: "INCREASE" })}>
        Increase
      </button>

      <button onClick={() => dispatch({ type: "DECREASE" })}>
        Decrease
      </button>

      <button onClick={() => dispatch({ type: "RESET" })}>
        Reset
      </button>

      <button
        onClick={() =>
          dispatch({
            type: "CHANGE_STATUS",
            payload: "Active"
          })
        }
      >
        Change Status
      </button>
    </div>
  );
}

export default Counter;
