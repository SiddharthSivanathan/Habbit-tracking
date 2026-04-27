import { auth, db } from "../firebase";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
} from "firebase/firestore";

// Collection reference
const habitsCollection = collection(db, "habits");

// Get current user
const getCurrentUser = () => {
  return auth.currentUser;
};

// Add a new habit
export const addHabit = async (habitName) => {
  try {
    const user = getCurrentUser();
    if (!user) throw new Error("No user logged in");

    const habitData = {
      userId: user.uid,
      name: habitName,
      createdAt: new Date(),
      history: {},
    };

    const docRef = await addDoc(habitsCollection, habitData);
    return { id: docRef.id, ...habitData };
  } catch (error) {
    console.error("Error adding habit:", error);
    throw error;
  }
};

// Get all habits for current user
export const getHabits = async () => {
  try {
    const user = getCurrentUser();
    if (!user) throw new Error("No user logged in");

    const q = query(
      habitsCollection,
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc")
    );

    const querySnapshot = await getDocs(q);
    const habits = [];
    
    querySnapshot.forEach((doc) => {
      habits.push({ id: doc.id, ...doc.data() });
    });

    return habits;
  } catch (error) {
    console.error("Error getting habits:", error);
    throw error;
  }
};

// Update habit (including history)
export const updateHabit = async (habitId, updateData) => {
  try {
    const habitRef = doc(db, "habits", habitId);
    await updateDoc(habitRef, updateData);
    return true;
  } catch (error) {
    console.error("Error updating habit:", error);
    throw error;
  }
};

// Toggle habit completion for a specific date
export const toggleHabitCompletion = async (habitId, date, completed) => {
  try {
    const habitRef = doc(db, "habits", habitId);
    const updateData = {
      [`history.${date}`]: completed,
      updatedAt: new Date(),
    };
    await updateDoc(habitRef, updateData);
    return true;
  } catch (error) {
    console.error("Error toggling habit completion:", error);
    throw error;
  }
};

// Delete a habit
export const deleteHabit = async (habitId) => {
  try {
    await deleteDoc(doc(db, "habits", habitId));
    return true;
  } catch (error) {
    console.error("Error deleting habit:", error);
    throw error;
  }
};

// Get habit statistics for a user
export const getHabitStats = async (userId) => {
  try {
    const q = query(habitsCollection, where("userId", "==", userId));
    const querySnapshot = await getDocs(q);
    
    let totalHabits = 0;
    let totalCompletions = 0;
    let perfectDays = 0;

    querySnapshot.forEach((doc) => {
      const habit = doc.data();
      totalHabits++;
      
      // Count completions
      Object.values(habit.history || {}).forEach(completed => {
        if (completed) totalCompletions++;
      });
    });

    return {
      totalHabits,
      totalCompletions,
      completionRate: totalHabits > 0 ? Math.round((totalCompletions / (totalHabits * 30)) * 100) : 0, // Assuming 30 days
    };
  } catch (error) {
    console.error("Error getting habit stats:", error);
    throw error;
  }
};
