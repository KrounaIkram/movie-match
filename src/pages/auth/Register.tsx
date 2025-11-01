// src/pages/Auth/Register.tsx
import React, { useState } from "react";
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
  IonText,
  IonAvatar,
  IonIcon,
  useIonToast,
  useIonLoading,
  useIonRouter,
  IonSpinner,
  IonRippleEffect,
} from "@ionic/react";
import { 
  person, 
  lockClosed, 
  camera, 
  calendar, 
  mail, 
  sparkles,
  checkmarkCircle
} from "ionicons/icons";
import { Camera, CameraResultType, CameraSource } from "@capacitor/camera";
import { db } from "../../firebase";
import { doc, setDoc } from "firebase/firestore";
import axios from "axios";
import bcrypt from "bcryptjs";
import "./Register.css";

const CLOUD_NAME = "dy1vdrdjo";
const UPLOAD_PRESET = "ionic_upload";

const Register: React.FC = () => {
  const router = useIonRouter();
  const [present] = useIonToast();
  const [presentLoading, dismissLoading] = useIonLoading();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    age: "",
    email: "",
    password: "",
    confirmPassword: "",
    photo: "",
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.firstName.trim()) newErrors.firstName = "Le prénom est requis";
    if (!formData.lastName.trim()) newErrors.lastName = "Le nom est requis";

    const age = parseInt(formData.age);
    if (!formData.age || isNaN(age) || age < 13 || age > 120)
      newErrors.age = "Âge entre 13 et 120 ans";

    if (!formData.email.trim()) newErrors.email = "Email requis";
    
    if (!formData.password) newErrors.password = "Mot de passe requis";
    if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = "Les mots de passe ne correspondent pas";
    if (!formData.photo) newErrors.photo = "Photo requise";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const uploadToCloudinary = async (photoDataUrl: string) => {
    const form = new FormData();
    form.append("file", photoDataUrl);
    form.append("upload_preset", UPLOAD_PRESET);

    const res = await axios.post(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
      form
    );
    return res.data.secure_url;
  };

  const takePhotoAndUpload = async () => {
    try {
      const photo = await Camera.getPhoto({
        quality: 90,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera,
      });

      if (!photo.dataUrl) return;

      const uploadedUrl = await uploadToCloudinary(photo.dataUrl);
      setFormData({ ...formData, photo: uploadedUrl });
      setErrors({ ...errors, photo: "" });

      present({
        message: "Photo ajoutée !",
        icon: checkmarkCircle,
        color: "success",
        duration: 1500,
      });
    } catch (err) {
      present({
        message: "Erreur photo",
        color: "danger",
        duration: 2000,
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    await presentLoading({ message: "Création du compte..." });

    try {
      const salt = bcrypt.genSaltSync(10);
      const passwordHash = bcrypt.hashSync(formData.password, salt);

      const userData: any = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        age: parseInt(formData.age),
        email: formData.email.trim(),
        passwordHash,
        photo: formData.photo,
        favorites: [],
        disabled: false,
        createdAt: new Date().toISOString(),
      };

      if (formData.email.trim() === 'admin@example.com') {
        userData.role = 'admin';
        userData.isAdmin = true;
      }

      await setDoc(doc(db, "users", formData.email.trim()), userData);

      present({
        message: "Compte créé avec succès !",
        icon: sparkles,
        color: "success",
        duration: 2500,
      });
      setTimeout(() => router.push("/login", "root"), 800);
    } catch (err: any) {
      present({
        message: err.message || "Erreur d'inscription",
        color: "danger",
        duration: 3000,
      });
    } finally {
      setLoading(false);
      dismissLoading();
    }
  };

  // Types pour les champs
  type Field = {
    icon: any;
    label: string;
    key: keyof typeof formData;
    type: 'text' | 'email' | 'password' | 'number';
  };

  const fields: Field[] = [
    { icon: person, label: "Prénom", key: "firstName", type: "text" },
    { icon: person, label: "Nom", key: "lastName", type: "text" },
    { icon: calendar, label: "Âge", key: "age", type: "number" },
    { icon: mail, label: "Email", key: "email", type: "email" },
    { icon: lockClosed, label: "Mot de passe", key: "password", type: "password" },
    { icon: lockClosed, label: "Confirmer", key: "confirmPassword", type: "password" },
  ];

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar className="toolbar-gradient">
          <IonTitle className="title-glow">
            <IonIcon icon={sparkles} /> Inscription
          </IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="register-bg">
        <div className="register-center">
          <div className="register-card ion-activatable ripple-parent">
            <IonRippleEffect />

            <div className="header-animation">
              <h1 className="title-pulse">Rejoignez-nous</h1>
              <p className="subtitle-fade">Entrez dans l'univers du cinéma</p>
            </div>

            <form onSubmit={handleSubmit} className="register-form">
              <div className="avatar-container">
                <IonAvatar className={`profile-avatar ${formData.photo ? 'has-photo' : ''}`}>
                  {formData.photo ? (
                    <img src={formData.photo} alt="Profil" className="avatar-img" />
                  ) : (
                    <IonIcon icon={person} className="avatar-icon" />
                  )}
                </IonAvatar>
                <IonButton 
                  fill="outline" 
                  size="small" 
                  onClick={takePhotoAndUpload}
                  className="camera-btn"
                >
                  <IonIcon icon={camera} slot="icon-only" />
                </IonButton>
              </div>
              {errors.photo && <IonText color="danger" className="error-bounce">{errors.photo}</IonText>}

              {fields.map((field, index) => (
                <div key={field.key} className="field-wrapper" style={{ animationDelay: `${0.1 + index * 0.1}s` }}>
                  <IonItem className="input-glow" lines="none">
                    <IonIcon icon={field.icon} slot="start" className="input-icon" />
                    <IonLabel position="stacked" className="label-float">
                      {field.label}
                    </IonLabel>
                    <IonInput
                      type={field.type}
                      value={formData[field.key]}
                      onIonInput={(e) => setFormData({ ...formData, [field.key]: e.detail.value ?? "" })}
                      className="custom-input"
                    />
                  </IonItem>
                  {errors[field.key] && (
                    <IonText color="danger" className="error-slide">
                      {errors[field.key]}
                    </IonText>
                  )}
                </div>
              ))}

              <IonButton 
                expand="block" 
                type="submit" 
                disabled={loading}
                className="submit-btn ion-activatable ripple-parent"
              >
                <IonRippleEffect />
                {loading ? (
                  <IonSpinner name="dots" />
                ) : (
                  <>
                    S'inscrire <IonIcon icon={sparkles} className="btn-icon" />
                  </>
                )}
              </IonButton>
            </form>

            <div className="footer-link">
              <IonText>
                Déjà inscrit ?{' '}
                <span onClick={() => router.push('/login')} className="login-link">
                  Se connecter
                </span>
              </IonText>
            </div>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Register;