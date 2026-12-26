import {createSlice, type PayloadAction} from '@reduxjs/toolkit';
import {type ILanguageState} from '@store/slice/language/language.interface';
import {initialState} from '@store/slice/language/language.state';
import {LANGUAGE} from '@store/slice/slice.constants';

const languageReducer = (state: ILanguageState, action: PayloadAction<{idiom: string}>) => ({
  ...state,
  idiom: action.payload.idiom,
});

const languageSlice = createSlice({
  name: LANGUAGE,
  initialState,
  reducers: {
    setLanguage: languageReducer,
  },
});

const {setLanguage} = languageSlice.actions;

export {setLanguage};
export default languageSlice.reducer;
