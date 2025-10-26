import { configureStore, combineReducers } from "@reduxjs/toolkit";
import userReducer from "../features/user/userSlice";
import {persistStore, persistReducer} from "redux-persist";
import storage from "redux-persist/lib/storage"; //This represents local storage

const persistConfig = {
    key: "root",    
    storage,  
    version: 1, 
};
const rootReducer  = combineReducers({user: userReducer});
const persistedReducer = persistReducer(persistConfig, rootReducer);

const store = configureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) => 
        getDefaultMiddleware({serializableCheck : false}),
    
});

export default store;
export const persistor = persistStore(store);