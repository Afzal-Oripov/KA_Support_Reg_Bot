"use client";

import { useState } from "react";
import styles from "./page.module.css";

const teacherHours = {
  ozod: {
    start: "09:00",
    end: "14:00",
    label: "Mr. Ozod",
  },
  jahongir: {
    start: "14:00",
    end: "20:00",
    label: "Mr. Jahongir",
  },
};

export default function Home() {
  const today = new Date().toISOString().split("T")[0];

  const [formData, setFormData] = useState({
    fullName: "",
    teacher: "",
    date: "",
    time: "",
    info: "",
    phone: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const hours = teacherHours[formData.teacher];

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "teacher") {
      setFormData((prev) => ({
        ...prev,
        teacher: value,
        time: "",
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const isTimeInRange = (time, start, end) => {
    return time >= start && time <= end;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    for (const key in formData) {
      if (!formData[key]) {
        setError("Пожалуйста, заполните все поля.");
        return;
      }
    }

    const teacher = teacherHours[formData.teacher];

    if (!isTimeInRange(formData.time, teacher.start, teacher.end)) {
      setError(
        `${teacher.label} доступен только с ${teacher.start} до ${teacher.end}.`
      );
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error();

      setSuccess(
        "Заявка успешно отправлена! Преподаватель получил уведомление."
      );

      setFormData({
        fullName: "",
        teacher: "",
        date: "",
        time: "",
        info: "",
        phone: "",
      });
    } catch {
      setError("Произошла ошибка. Попробуйте ещё раз.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={styles.mainContainer}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.header}>
          <h1>Поддержка по обучению</h1>
          <p>Запишитесь на индивидуальную консультацию с преподавателем.</p>
        </div>

        <label>
          Имя и фамилия *
          <input
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
          />
        </label>

        <label>
          Преподаватель *
          <select
            name="teacher"
            value={formData.teacher}
            onChange={handleChange}
          >
            <option value="">— Выберите преподавателя —</option>
            <option value="ozod">
              Mr. Ozod (09:00–14:00)
            </option>
            <option value="jahongir">
              Mr. Jahongir (14:00–20:00)
            </option>
          </select>
        </label>

        <label>
          Дата *
          <input
            type="date"
            name="date"
            min={today}
            value={formData.date}
            onChange={handleChange}
          />
        </label>

        <label>
          Время *
          <input
            type="time"
            name="time"
            value={formData.time}
            min={hours?.start}
            max={hours?.end}
            onChange={handleChange}
          />
        </label>

        {hours && (
          <small>
            Доступно: {hours.start} - {hours.end}
          </small>
        )}

        <label>
          Что нужно объяснить? *
          <textarea
            rows={3}
            name="info"
            value={formData.info}
            onChange={handleChange}
          />
        </label>

        <label>
          Номер телефона *
          <input
            type="tel"
            name="phone"
            placeholder="+998 90 123 45 67"
            value={formData.phone}
            onChange={handleChange}
          />
        </label>

        {error && <p className={styles.error}>{error}</p>}

        {success && (
          <p className={styles.success}>{success}</p>
        )}

        <button disabled={loading}>
          {loading ? "Отправка..." : "Записаться"}
        </button>
      </form>
    </main>
  );
}