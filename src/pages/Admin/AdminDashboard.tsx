import { useState, useEffect } from 'react';
import {
  IonPage, IonContent, IonCard, IonCardHeader, IonCardTitle,
  IonCardContent, IonButton, IonList, IonItem, IonLabel,
  IonAvatar, IonBadge, IonSegment, IonSegmentButton
} from '@ionic/react';
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db, auth } from '../../firebase';

interface User {
  uid: string;
  email: string;
  firstName: string;
  lastName: string;
  age: number;
  photo: string;
  status: 'pending' | 'active' | 'disabled';
  createdAt: string;
}

const AdminDashboard = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [filter, setFilter] = useState<'pending' | 'active' | 'disabled'>('pending');
  const [loading, setLoading] = useState(true);

  // Charger les utilisateurs
  const loadUsers = async () => {
    setLoading(true);
    try {
      const q = query(
        collection(db, 'users'),
        where('status', '==', filter)
      );
      
      const snapshot = await getDocs(q);
      const usersData = snapshot.docs.map(doc => ({
        uid: doc.id,
        ...doc.data()
      })) as User[];
      
      setUsers(usersData);
    } catch (error) {
      console.error('Erreur chargement:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [filter]);

  // Valider un utilisateur
  const validateUser = async (userId: string) => {
    try {
      await updateDoc(doc(db, 'users', userId), {
        status: 'active',
        validatedBy: auth.currentUser?.uid,
        validatedAt: new Date().toISOString()
      });
      
      alert('✅ Utilisateur validé !');
      loadUsers();
    } catch (error) {
      console.error('Erreur validation:', error);
      alert('Erreur lors de la validation');
    }
  };

  // Désactiver un utilisateur
  const disableUser = async (userId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir désactiver cet utilisateur ?')) {
      return;
    }

    try {
      await updateDoc(doc(db, 'users', userId), {
        status: 'disabled'
      });
      
      alert('🚫 Utilisateur désactivé');
      loadUsers();
    } catch (error) {
      console.error('Erreur désactivation:', error);
      alert('Erreur lors de la désactivation');
    }
  };

  // Réactiver un utilisateur
  const enableUser = async (userId: string) => {
    try {
      await updateDoc(doc(db, 'users', userId), {
        status: 'active'
      });
      
      alert('✅ Utilisateur réactivé');
      loadUsers();
    } catch (error) {
      console.error('Erreur réactivation:', error);
    }
  };

  return (
    <IonPage>
      <IonContent className="ion-padding">
        <h1>🎬 Dashboard Admin</h1>

        <IonSegment value={filter} onIonChange={e => setFilter(e.detail.value as any)}>
          <IonSegmentButton value="pending">
            En attente
          </IonSegmentButton>
          <IonSegmentButton value="active">
            Actifs
          </IonSegmentButton>
          <IonSegmentButton value="disabled">
            Désactivés
          </IonSegmentButton>
        </IonSegment>

        {loading ? (
          <p>Chargement...</p>
        ) : (
          <IonList>
            {users.map(user => (
              <IonCard key={user.uid}>
                <IonCardHeader>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <IonAvatar>
                      <img src={user.photo} alt={user.firstName} />
                    </IonAvatar>
                    <div>
                      <IonCardTitle>
                        {user.firstName} {user.lastName}
                      </IonCardTitle>
                      <IonBadge color={
                        user.status === 'pending' ? 'warning' :
                        user.status === 'active' ? 'success' : 'danger'
                      }>
                        {user.status}
                      </IonBadge>
                    </div>
                  </div>
                </IonCardHeader>

                <IonCardContent>
                  <IonItem lines="none">
                    <IonLabel>
                      <p>📧 {user.email}</p>
                      <p>🎂 {user.age} ans</p>
                      <p>📅 Inscrit le: {new Date(user.createdAt).toLocaleDateString()}</p>
                    </IonLabel>
                  </IonItem>

                  <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                    {user.status === 'pending' && (
                      <>
                        <IonButton expand="block" onClick={() => validateUser(user.uid)}>
                          ✅ Valider
                        </IonButton>
                        <IonButton expand="block" color="danger" onClick={() => disableUser(user.uid)}>
                          ❌ Refuser
                        </IonButton>
                      </>
                    )}

                    {user.status === 'active' && (
                      <IonButton expand="block" color="warning" onClick={() => disableUser(user.uid)}>
                        🚫 Désactiver
                      </IonButton>
                    )}

                    {user.status === 'disabled' && (
                      <IonButton expand="block" color="success" onClick={() => enableUser(user.uid)}>
                        ✅ Réactiver
                      </IonButton>
                    )}
                  </div>
                </IonCardContent>
              </IonCard>
            ))}

            {users.length === 0 && (
              <p style={{ textAlign: 'center', marginTop: '50px' }}>
                Aucun utilisateur {filter === 'pending' ? 'en attente' : filter}
              </p>
            )}
          </IonList>
        )}
      </IonContent>
    </IonPage>
  );
};

export default AdminDashboard;