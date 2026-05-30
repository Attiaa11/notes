import { useEffect, useState } from "react";
import {
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { db } from "./api"; 

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  updateDoc,
} from "firebase/firestore";

const notesCollection = collection(db, "notes");
export default function App() {
  const [note, setNote] = useState("");
  const [notes, setNotes] = useState([]);
  const [editingId, setEditingId] = useState(null);

  // NEW FEATURES
  const [search, setSearch] = useState("");
  const [darkMode, setDarkMode] = useState(false);

  // ADD / UPDATE NOTE
  const addOrUpdateNote = async () => {
    if (note.trim() === "") return;

    if (editingId) {
      const noteDoc = doc(db, "notes", editingId);

      await updateDoc(noteDoc, {
        text: note,
        date: new Date().toLocaleString(),
      });

      setEditingId(null);
    } else {
      await addDoc(notesCollection, {
        text: note,
        pinned: false,
        date: new Date().toLocaleString(),
      });
    }

    setNote("");

    fetchNotes();
  };

  // DELETE NOTE
  const deleteNote = async (id) => {
    const noteDoc = doc(db, "notes", id);

    await deleteDoc(noteDoc);

    fetchNotes();
  };

  // EDIT NOTE
  const editNote = (item) => {
    setNote(item.text);
    setEditingId(item.id);
  };

  // PIN NOTE
  const pinNote = async (id, currentPin) => {
    const noteDoc = doc(db, "notes", id);

    await updateDoc(noteDoc, {
      pinned: !currentPin,
    });

    fetchNotes();
  };

  const fetchNotes = async () => {
    const data = await getDocs(notesCollection);

    const filteredData = data.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    }));

    setNotes(filteredData);
  };

  // SEARCH FILTER
  const filteredNotes = notes.filter((item) =>
    item.text.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    fetchNotes();
  }, []);

  return (
    <SafeAreaView
      style={[
        styles.container,
        {
          backgroundColor: darkMode ? "#121212" : "#fff",
        },
      ]}
    >
      {/* TITLE */}
      <Text
        style={[
          styles.title,
          { color: darkMode ? "#fff" : "#000" },
        ]}
      >
        Notes App
      </Text>

      {/* DARK MODE BUTTON */}
      <TouchableOpacity
        style={styles.darkButton}
        onPress={() => setDarkMode(!darkMode)}
      >
        <Text style={styles.buttonText}>
          {darkMode ? "Light Mode" : "Dark Mode"}
        </Text>
      </TouchableOpacity>

      {/* NOTE INPUT */}
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: darkMode ? "#1f1f1f" : "#fff",
            color: darkMode ? "#fff" : "#000",
          },
        ]}
        placeholder="Write note..."
        placeholderTextColor={darkMode ? "#aaa" : "#666"}
        value={note}
        onChangeText={setNote}
        maxLength={200}
      />

      {/* CHARACTER COUNTER */}
      <Text
        style={{
          color: darkMode ? "#fff" : "#000",
          marginBottom: 10,
        }}
      >
        {note.length}/200
      </Text>

      {/* ADD BUTTON */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={addOrUpdateNote}
      >
        <Text style={styles.buttonText}>
          {editingId ? "Update Note" : "Add Note"}
        </Text>
      </TouchableOpacity>

      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: darkMode ? "#1f1f1f" : "#fff",
            color: darkMode ? "#fff" : "#000",
          },
        ]}
        placeholder="Search notes..."
        placeholderTextColor={darkMode ? "#aaa" : "#666"}
        value={search}
        onChangeText={setSearch}
      />

      {/* NOTES LIST */}
      <FlatList
        data={filteredNotes}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View
            style={[
              styles.noteBox,
              {
                backgroundColor: darkMode
                  ? "#1f1f1f"
                  : "#f1f1f1",
              },
            ]}
          >
            {/* NOTE TEXT */}
            <Text
              style={[
                styles.noteText,
                { color: darkMode ? "#fff" : "#000" },
              ]}
            >
              {item.pinned ? "📌 " : ""}
              {item.text}
            </Text>

            {/* DATE */}
            <Text
              style={{
                color: darkMode ? "#bbb" : "#555",
                marginBottom: 10,
                fontSize: 12,
              }}
            >
              {item.date}
            </Text>

            {/* BUTTONS */}
            <View style={styles.buttonContainer}>
              {/* PIN */}
              <TouchableOpacity
                style={styles.pinButton}
                onPress={() => pinNote(item.id, item.pinned)}
              >
                <Text style={styles.buttonText}>
                  {item.pinned ? "Unpin" : "Pin"}
                </Text>
              </TouchableOpacity>

              {/* EDIT */}
              <TouchableOpacity
                style={styles.editButton}
                onPress={() => editNote(item)}
              >
                <Text style={styles.buttonText}>Edit</Text>
              </TouchableOpacity>

              {/* DELETE */}
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => deleteNote(item.id)}
              >
                <Text style={styles.buttonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 50,
  },

  title: {
    fontSize: 30,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },

  input: {
    borderWidth: 1,
    borderColor: "#999",
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
  },

  addButton: {
    backgroundColor: "#395c79",
    padding: 15,
    width: 160,
    borderRadius: 10,
    marginBottom: 20,
  },

  darkButton: {
    backgroundColor: "#395c79",
    padding: 15,
    width: 160,
    borderRadius: 10,
    marginBottom: 15,
  },

  buttonText: {
    color: "white",
    textAlign: "center",
    fontWeight: "bold",
  },

  noteBox: {
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },

  noteText: {
    fontSize: 16,
    marginBottom: 5,
  },

  buttonContainer: {
    flexDirection: "row",
    margin: 2,
    justifyContent: "center",
  },

  pinButton: {
    backgroundColor: "#6086a5",
    padding: 10,
    paddingHorizontal: 15,
    borderRadius: 10,
    margin: 5,
  },

  editButton: {
    backgroundColor: "#6086a5",
    padding: 10,
    paddingHorizontal: 15,
    margin: 5,
    borderRadius: 10,
  },

  deleteButton: {
    backgroundColor: "#6086a5",
    padding: 10,
    paddingHorizontal: 15,
    borderRadius: 10,
    margin: 5,
  },
});