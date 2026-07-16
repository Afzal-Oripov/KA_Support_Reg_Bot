"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from 'framer-motion';
import Image from "next/image";
import {
  User,
  GraduationCap,
  Calendar,
  Clock3,
  Phone,
  FileText,
  CheckCircle2,
  Loader2,
  Send,
  Globe,
} from "lucide-react";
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

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 1) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.1,
      duration: 0.45,
    },
  }),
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

    if (name === "phone") {
      // Accept digits only, format as +998 90 123 45 67
      let digits = value.replace(/\D/g, "");
      if (digits.startsWith("998")) {
        digits = digits.slice(3);
      }
      if (digits.length > 9) digits = digits.slice(0, 9);
      let formatted = "+998";
      if (digits.length > 0) formatted += " " + digits.slice(0, 2);
      if (digits.length >= 3) formatted += " " + digits.slice(2, 5);
      if (digits.length >= 6) formatted += " " + digits.slice(5, 7);
      if (digits.length >= 8) formatted += " " + digits.slice(7, 9);
      setFormData((prev) => ({
        ...prev,
        phone: formatted,
      }));
      return;
    }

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

  const generateSlots = (start, end) => {
    if (!start || !end) return [];
    const slots = [];
    let [h, m] = start.split(":").map(Number);
    const [eh, em] = end.split(":").map(Number);
    while (h < eh || (h === eh && m <= em)) {
      slots.push(
        `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`
      );
      m += 60;
      if (m >= 60) {
        m = 0;
        h++;
      }
    }
    return slots;
  };
  const slots = hours ? generateSlots(hours.start, hours.end) : [];

  // Success modal state for auto close
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        setSuccess("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  return (
    <main className={styles.mainContainer}>
      <motion.form
        initial="hidden"
        animate="visible"
        className={styles.form}
        onSubmit={handleSubmit}
      >
        <motion.div
          custom={0}
          variants={fadeUp}
          className={styles.header}
          key="header"
        >
          <h1>Поддержка по обучению</h1>
          <p>Запишитесь на индивидуальную консультацию с преподавателем.</p>
        </motion.div>

        <motion.div custom={1} variants={fadeUp} className={styles.fieldGroup}>
          <label className={styles.label}>
            <GraduationCap className={styles.icon} />
            Преподаватель *
          </label>
          <div className={styles.teacherCards}>
            {Object.entries(teacherHours).map(([key, { label, start, end }]) => (
              <motion.button
                key={key}
                type="button"
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    teacher: key,
                    time: "",
                  }))
                }
                className={`${styles.teacherCard} ${formData.teacher === key ? styles.teacherCardSelected : ""
                  }`}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                aria-pressed={formData.teacher === key}
              >
                <div className={styles.teacherName}>{label}</div>
                <div className={styles.teacherHours}>
                  {start} – {end}
                </div>
              </motion.button>
            ))}
          </div>
        </motion.div>

        <motion.div custom={2} variants={fadeUp} className={styles.fieldGroup}>
          <label className={styles.label}>
            <User className={styles.icon} />
            Имя и фамилия *
          </label>
          <input
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            autoComplete="name"
          />
        </motion.div>

        <motion.div custom={3} variants={fadeUp} className={styles.fieldGroup}>
          <label className={styles.label}>
            <Calendar className={styles.icon} />
            Дата *
          </label>
          <input
            type="date"
            name="date"
            min={today}
            value={formData.date}
            onChange={handleChange}
          />
        </motion.div>

        <motion.div custom={4} variants={fadeUp} className={styles.fieldGroup}>
          <label className={styles.label}>
            <Clock3 className={styles.icon} />
            Время *
          </label>
          <div className={styles.slotGrid}>
            {slots.map((slot) => (
              <motion.button
                type="button"
                key={slot}
                className={`${styles.slot} ${formData.time === slot ? styles.activeSlot : ""
                  }`}
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    time: slot,
                  }))
                }
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                aria-pressed={formData.time === slot}
              >
                {slot}
              </motion.button>
            ))}
          </div>
          {hours && (
            <small className={styles.availableHours}>
              Доступно: {hours.start} - {hours.end}
            </small>
          )}
        </motion.div>

        <motion.div custom={5} variants={fadeUp} className={styles.fieldGroup}>
          <label className={styles.label}>
            <FileText className={styles.icon} />
            Что нужно объяснить? *
          </label>
          <textarea
            rows={3}
            name="info"
            value={formData.info}
            onChange={handleChange}
          />
        </motion.div>

        <motion.div custom={6} variants={fadeUp} className={styles.fieldGroup}>
          <label className={styles.label}>
            <Phone className={styles.icon} />
            Номер телефона *
          </label>
          <input
            type="tel"
            name="phone"
            placeholder="+998 90 123 45 67"
            value={formData.phone}
            onChange={handleChange}
            maxLength={18}
            inputMode="tel"
            pattern="\+998\s\d{2}\s\d{3}\s\d{2}\s\d{2}"
          />
        </motion.div>

        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={styles.error}
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        <motion.div custom={7} variants={fadeUp} className={styles.fieldGroup}>
          <button disabled={loading} type="submit" className={styles.submitBtn} style={{ marginTop: "24px" }}>
            {loading ? (
              <>
                <Loader2 className={styles.loaderIcon} />
                Отправка...
              </>
            ) : (
              <>
                <Send className={styles.sendIcon} />
                Записаться
              </>
            )}
          </button>
        </motion.div>
      </motion.form>

      <footer className={styles.footer}>
        <div className={styles.footerBrand}>
          <Image
            src="/logo.png"
            alt="Kings Academy Logo"
            width={42}
            height={42}
            className={styles.footerLogo}
          />

          <h2 className={styles.footerHeading}>Kings Academy</h2>
        </div>

        <nav className={styles.footerNav}>
          <a
            href="https://t.me/"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.footerLink}
          >
            Telegram
          </a>

          <span className={styles.footerSeparator}>•</span>

          <a
            href="https://instagram.com/"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.footerLink}
          >
            Instagram
          </a>

          <span className={styles.footerSeparator}>•</span>

          <a
            href="tel:+998901234567"
            className={styles.footerLink}
          >
            Phone
          </a>
        </nav>

        <div className={styles.footerDivider}></div>

        <p className={styles.footerCopyright}>
          © 2026 Kings Academy
        </p>

        <div className={styles.footerDev}>
          <span>Designed & Developed by</span>
          <a
            href="https://afdev775.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.footerDevLink}
          >
            AfDev
          </a>
        </div>
      </footer>

      <AnimatePresence>
        {success && (
          <motion.div
            className={styles.successModalOverlay}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className={styles.successModalCard}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
            >
              <CheckCircle2 className={styles.successIcon} />
              <h2>Заявка отправлена!</h2>
              <p>Преподаватель уже получил уведомление.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}