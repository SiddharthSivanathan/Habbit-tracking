import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom"; 
import { auth, db } from "../firebase";

import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function Dashboard() {
  const [habits, setHabits] = useState([]);
  const [newHabit, setNewHabit] = useState("");
  const [editingIndex, setEditingIndex] = useState(null);
  const [editText, setEditText] = useState("");
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthName = currentDate.toLocaleString("default", {
    month: "long",
    year: "numeric",
  });

  useEffect(() => {
    const fetchHabits = async () => {
      const user = auth.currentUser;
      if (!user) return;

      const snapshot = await getDocs(
        collection(db, "users", user.uid, "habits")
      );

      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setHabits(data);
    };

    fetchHabits();
  }, []);

  const addHabit = async () => {
  if (!newHabit.trim()) return;

  const user = auth.currentUser;
  if (!user) return;

  const docRef = await addDoc(
    collection(db, "users", user.uid, "habits"),
    {
      name: newHabit,
      history: {},
    }
  );

  setHabits([
    ...habits,
    { id: docRef.id, name: newHabit, history: {} },
  ]);

  setNewHabit("");
};

  const deleteHabit = async (id) => {
  const user = auth.currentUser;
  if (!user) return;

  await deleteDoc(doc(db, "users", user.uid, "habits", id));

  setHabits(habits.filter((h) => h.id !== id));
};

  const startEdit = (index) => {
    setEditingIndex(index);
    setEditText(habits[index].name);
  };

  const saveEdit = async (index) => {
  const user = auth.currentUser;
  if (!user) return;

  const habit = habits[index];

  await updateDoc(
    doc(db, "users", user.uid, "habits", habit.id),
    {
      name: editText,
    }
  );

  const updated = [...habits];
  updated[index].name = editText;

  setHabits(updated);
  setEditingIndex(null);
};

  const toggleDay = async (habitIndex, day) => {
  const user = auth.currentUser;
  if (!user) return;

  const habit = habits[habitIndex];

  const updatedHistory = {
    ...habit.history,
    [day]: !habit.history?.[day],
  };

  await updateDoc(
    doc(db, "users", user.uid, "habits", habit.id),
    {
      history: updatedHistory,
    }
  );

  const updated = [...habits];
  updated[habitIndex].history = updatedHistory;

  setHabits(updated);
};

  const formatLocalDate = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  const getCalendar = () => {
    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const weeks = [];
    let currentWeek = new Array(7).fill(null);
    let day = 1;

    for (let i = firstDayIndex; i < 7; i++) {
      currentWeek[i] = formatLocalDate(new Date(year, month, day));
      day++;
    }

    weeks.push(currentWeek);

    while (day <= totalDays) {
      let week = new Array(7).fill(null);

      for (let i = 0; i < 7 && day <= totalDays; i++) {
        week[i] = formatLocalDate(new Date(year, month, day));
        day++;
      }

      weeks.push(week);
    }

    return weeks;
  };

  const weeks = getCalendar();

  const chartData = [];

  for (let d = 1; d <= new Date(year, month + 1, 0).getDate(); d++) {
    const dateStr = formatLocalDate(new Date(year, month, d));
    let done = 0;

    habits.forEach((h) => {
      if (h.history[dateStr]) done++;
    });

    const percent =
      habits.length === 0
        ? 0
        : Math.round((done / habits.length) * 100);

    chartData.push({
      date: d,
      value: percent,
    });
  }

  const goPrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const goNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const totalHabits = habits.length;
  const completedToday = habits.filter((h) =>
    h.history[formatLocalDate(new Date())]
  ).length;

  const completionRate =
    totalHabits === 0
      ? 0
      : Math.round((completedToday / totalHabits) * 100);

  return (
    <div className="min-h-screen bg-gray-50 p-6">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Hello, User! 👋
          </h1>
          <p className="text-gray-600">
            Track your daily habits
          </p>
        </div>

        {/* RIGHT SIDE NAV */}
        <div className="flex items-center gap-4">
          <Link
            to="/yearly"
            className="bg-green-600 text-white px-4 py-2 rounded-lg shadow hover:bg-green-700"
          >
            📊 Yearly Stats
          </Link>

          <Link
            to="/login"
            className="text-gray-500 hover:text-gray-700"
          >
            Logout
          </Link>
        </div>

      </div>

      {/* STATS */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl shadow">
          <p className="text-gray-500">Today's Completion</p>
          <h2 className="text-2xl font-bold">{completionRate}%</h2>
        </div>

        <div className="bg-white p-4 rounded-xl shadow">
          <p className="text-gray-500">Completed Today</p>
          <h2 className="text-2xl font-bold">{completedToday}</h2>
        </div>

        <div className="bg-white p-4 rounded-xl shadow">
          <p className="text-gray-500">Total Habits</p>
          <h2 className="text-2xl font-bold">{totalHabits}</h2>
        </div>
      </div>

      {/* ADD INPUT */}
      <div className="flex gap-2 mb-6">
        <input
          value={newHabit}
          onChange={(e) => setNewHabit(e.target.value)}
          placeholder="Enter new habit..."
          className="border p-2 w-full rounded-lg"
        />
        <button
          onClick={addHabit}
          className="bg-blue-500 text-white px-4 rounded-lg"
        >
          Add
        </button>
      </div>

      {/* MONTH NAV */}
      <div className="flex justify-between items-center mb-4">
        <button onClick={goPrevMonth}>←</button>
        <h1 className="text-xl font-bold">{monthName}</h1>
        <button onClick={goNextMonth}>→</button>
      </div>

      {/* TABLE */}
      <div className="overflow-x-auto bg-white rounded-xl shadow">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2">Habit</th>
              {weeks.map((_, i) => (
                <th key={i} colSpan={7}>Week {i + 1}</th>
              ))}
            </tr>

            <tr>
              <th></th>
              {weeks.flat().map((day, i) => (
                <th key={i}>
                  {["Su","Mo","Tu","We","Th","Fr","Sa"][i % 7]}
                  <br />
                  {day ? new Date(day).getDate() : ""}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {habits.map((habit, hIndex) => (
              <tr key={hIndex} className="hover:bg-gray-50">

                <td className="p-2">
                  {editingIndex === hIndex ? (
                    <>
                      <input
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="border p-1 rounded"
                      />
                      <button onClick={() => saveEdit(hIndex)}>✔</button>
                    </>
                  ) : (
                    <>
                      {habit.name}
                      <button onClick={() => startEdit(hIndex)}>✏️</button>
                      <button onClick={() => deleteHabit(habit.id)}>🗑</button>
                    </>
                  )}
                </td>

                {weeks.flat().map((day, dIndex) => (
                  <td key={dIndex} className="text-center">
                    {day && (
                      <div
                        onClick={() => toggleDay(hIndex, day)}
                        className={`w-5 h-5 mx-auto rounded cursor-pointer ${
                          habit.history[day]
                            ? "bg-green-500"
                            : "bg-gray-200"
                        }`}
                      />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* GRAPH */}
      <div className="mt-6 bg-white p-4 rounded-xl shadow">
        <h2 className="text-lg font-semibold mb-2">
          Monthly Progress
        </h2>

        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={chartData}>
            <XAxis dataKey="date" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#22c55e"
              strokeWidth={3}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <p className="text-center text-gray-500 mt-6 italic">
        "Small daily improvements lead to big results 🚀"
      </p>

    </div>
  );
}

export default Dashboard;