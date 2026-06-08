<?php

namespace App\DataFixtures;

use App\Entity\Maintenance;
use App\Entity\User;
use App\Entity\Caravan;
use App\Entity\Reservation;
use Doctrine\Bundle\FixturesBundle\Fixture;
use Doctrine\Persistence\ObjectManager;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

class AppFixtures extends Fixture
{
    // ✅ Images stables Unsplash (format direct + curated)
    private const IMG = [
        // Vans aménagés
        'van1'  => 'https://images.unsplash.com/photo-1603625802818-43c1acab9ae7?w=800&q=80',
        'van2'  => 'https://images.unsplash.com/photo-1561361058-c24e016de5a8?w=800&q=80',
        'van3'  => 'https://images.unsplash.com/photo-1496545672447-f699b503d270?w=800&q=80',
        'van4'  => 'https://images.unsplash.com/photo-1574856344991-aaa31b6f4ce3?w=800&q=80',
        // Grand camping-car
        'cc1'   => 'https://images.unsplash.com/photo-1533591380348-14193f1de18f?w=800&q=80',
        'cc2'   => 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&q=80',
        'cc3'   => 'https://images.unsplash.com/photo-1587502537745-84b86da1204f?w=800&q=80',
        'cc4'   => 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&q=80',
        // Caravane classique
        'car1'  => 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80',
        'car2'  => 'https://images.unsplash.com/photo-1519677100203-a0e668c92439?w=800&q=80',
        'car3'  => 'https://images.unsplash.com/photo-1527786356703-4b100091cd2c?w=800&q=80',
        'car4'  => 'https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?w=800&q=80',
        // Paysages Afrique du Nord
        'sahara1' => 'https://images.unsplash.com/photo-1509233725247-49e657c54213?w=800&q=80',
        'sahara2' => 'https://images.unsplash.com/photo-1548777123-e216912df7d8?w=800&q=80',
        'coast1'  => 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&q=80',
        'coast2'  => 'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=800&q=80',
    ];

    private UserPasswordHasherInterface $passwordHasher;

    public function __construct(UserPasswordHasherInterface $passwordHasher)
    {
        $this->passwordHasher = $passwordHasher;
    }

    public function load(ObjectManager $manager): void
    {
        // ========================================
        // 1️⃣ CRÉER LES UTILISATEURS
        // ========================================
        
        // 👑 Administrateur
        $admin = new User();
        $admin->setEmail('admin@mouka.tn')
            ->setPassword($this->passwordHasher->hashPassword($admin, 'admin123'))
            ->setFirstName('Admin')
            ->setLastName('Mouka')
            ->setPhone('+216 70 000 000')
            ->setRole('ROLE_ADMIN')
            ->setIsVerified(true)
            ->setIsActive(true);
        $manager->persist($admin);

        // 🏠 Propriétaire
        $proprio = new User();
        $proprio->setEmail('proprio@mouka.tn')
            ->setPassword($this->passwordHasher->hashPassword($proprio, 'proprio123'))
            ->setFirstName('Mehdi')
            ->setLastName('Chaouch')
            ->setPhone('+216 98 456 789')
            ->setRole('ROLE_PROPRIETAIRE')
            ->setIsVerified(true)
            ->setIsActive(true);
        $manager->persist($proprio);

        // 👤 Client
        $client1 = new User();
        $client1->setEmail('client@mouka.tn')
            ->setPassword($this->passwordHasher->hashPassword($client1, 'client123'))
            ->setFirstName('Ahmed')
            ->setLastName('Ben Ali')
            ->setPhone('+216 22 123 456')
            ->setRole('ROLE_CLIENT')
            ->setIsVerified(true)
            ->setIsActive(true);
        $manager->persist($client1);

        // ========================================
        // 2️⃣ CRÉER LES CARAVANES
        // ========================================
        $caravansData = [
            [
                'name' => 'Sahara Luxe Premium',
                'description' => 'Grand capucine spacieux avec salon panoramique, cuisine équipée et autonomie renforcée pour le désert.',
                'vehicleType' => 'Grand capucine', 'city' => 'Tozeur', 'country' => 'TN',
                'pricePerDay' => '180.00',
                'imageUrl' => self::IMG['cc1'],
                'images' => [self::IMG['cc1'], self::IMG['cc2'], self::IMG['cc3'], self::IMG['sahara1']],
                'capacity' => 4, 'status' => 'disponible',
                'hasAirConditioning' => true, 'hasKitchen' => true, 'hasShower' => true,
                'hasToilet' => true, 'hasWifi' => true, 'hasGPS' => true, 'hasSolarPanel' => true,
                'ownerName' => 'Mehdi Chaouch', 'ownerPhone' => '+216 98 456 789', 'ownerUser' => $proprio,
                'latitude' => '33.9197', 'longitude' => '8.1335', 'averageRating' => 4.8,
            ],
            [
                'name' => 'Méditerranée Breeze',
                'description' => 'Van aménagé compact pour partir léger entre Hammamet, Sousse et les plages tunisiennes.',
                'vehicleType' => 'Van aménagé', 'city' => 'Hammamet', 'country' => 'TN',
                'pricePerDay' => '150.00',
                'imageUrl' => self::IMG['van1'],
                'images' => [self::IMG['van1'], self::IMG['van2'], self::IMG['van4'], self::IMG['coast1']],
                'capacity' => 3, 'status' => 'disponible',
                'hasAirConditioning' => true, 'hasKitchen' => true, 'hasShower' => true,
                'hasToilet' => true, 'hasWifi' => false, 'hasGPS' => true, 'hasSolarPanel' => false,
                'ownerName' => 'Mehdi Chaouch', 'ownerPhone' => '+216 98 456 789', 'ownerUser' => $proprio,
                'latitude' => '36.4000', 'longitude' => '10.6167', 'averageRating' => 4.6,
            ],
            [
                'name' => 'Oasis Familiale XL',
                'description' => 'Grande capucine familiale pour six voyageurs avec douche, toilettes et panneaux solaires.',
                'vehicleType' => 'Grand capucine', 'city' => 'Sousse', 'country' => 'TN',
                'pricePerDay' => '220.00',
                'imageUrl' => self::IMG['cc4'],
                'images' => [self::IMG['cc4'], self::IMG['cc1'], self::IMG['car4'], self::IMG['coast2']],
                'capacity' => 6, 'status' => 'disponible',
                'hasAirConditioning' => true, 'hasKitchen' => true, 'hasShower' => true,
                'hasToilet' => true, 'hasWifi' => true, 'hasGPS' => true, 'hasSolarPanel' => true,
                'ownerName' => 'Mehdi Chaouch', 'ownerPhone' => '+216 98 456 789', 'ownerUser' => $proprio,
                'latitude' => '35.8256', 'longitude' => '10.6084', 'averageRating' => 4.9,
            ],
            [
                'name' => 'Nomade Aventure',
                'description' => 'Cellule amovible robuste pour pistes sahariennes, compacte et facile à installer.',
                'vehicleType' => 'Cellule amovible', 'city' => 'Douz', 'country' => 'TN',
                'pricePerDay' => '95.00',
                'imageUrl' => self::IMG['car4'],
                'images' => [self::IMG['car4'], self::IMG['sahara1'], self::IMG['sahara2']],
                'capacity' => 2, 'status' => 'disponible',
                'hasAirConditioning' => false, 'hasKitchen' => true, 'hasShower' => false,
                'hasToilet' => true, 'hasWifi' => false, 'hasGPS' => true, 'hasSolarPanel' => true,
                'ownerName' => 'Mehdi Chaouch', 'ownerPhone' => '+216 98 456 789', 'ownerUser' => $proprio,
                'latitude' => '33.4667', 'longitude' => '9.0167', 'averageRating' => 4.3,
            ],
            [
                'name' => 'Djerba Paradise',
                'description' => 'Van aménagé lumineux avec couchage double et cuisine pour explorer Djerba en liberté.',
                'vehicleType' => 'Van aménagé', 'city' => 'Djerba', 'country' => 'TN',
                'pricePerDay' => '200.00',
                'imageUrl' => self::IMG['van3'],
                'images' => [self::IMG['van3'], self::IMG['van1'], self::IMG['coast1']],
                'capacity' => 4, 'status' => 'disponible',
                'hasAirConditioning' => true, 'hasKitchen' => true, 'hasShower' => true,
                'hasToilet' => true, 'hasWifi' => true, 'hasGPS' => false, 'hasSolarPanel' => true,
                'ownerName' => 'Mehdi Chaouch', 'ownerPhone' => '+216 98 456 789', 'ownerUser' => $proprio,
                'latitude' => '33.8076', 'longitude' => '10.8451', 'averageRating' => 4.7,
            ],
            [
                'name' => 'Carthage Prestige',
                'description' => 'Grand capucine premium proche de Carthage, actuellement réservé à la maintenance.',
                'vehicleType' => 'Grand capucine', 'city' => 'Carthage', 'country' => 'TN',
                'pricePerDay' => '350.00',
                'imageUrl' => self::IMG['cc2'],
                'images' => [self::IMG['cc2'], self::IMG['cc3'], self::IMG['coast2']],
                'capacity' => 5, 'status' => 'en_maintenance',
                'hasAirConditioning' => true, 'hasKitchen' => true, 'hasShower' => true,
                'hasToilet' => true, 'hasWifi' => true, 'hasGPS' => true, 'hasSolarPanel' => true,
                'ownerName' => 'Mehdi Chaouch', 'ownerPhone' => '+216 98 456 789', 'ownerUser' => $proprio,
                'latitude' => '36.8529', 'longitude' => '10.3233', 'averageRating' => 5.0,
            ],
            [
                'name' => 'Oran Sunset Van',
                'description' => 'Van aménagé moderne pour road-trip sur la côte ouest algérienne.',
                'vehicleType' => 'Van aménagé', 'city' => 'Oran', 'country' => 'DZ',
                'pricePerDay' => '120.00',
                'imageUrl' => self::IMG['van4'],
                'images' => [self::IMG['van4'], self::IMG['van2'], self::IMG['coast2']],
                'capacity' => 2, 'status' => 'disponible',
                'hasAirConditioning' => true, 'hasKitchen' => true, 'hasShower' => true,
                'hasToilet' => false, 'hasWifi' => false, 'hasGPS' => true, 'hasSolarPanel' => false,
                'ownerName' => 'Mehdi Chaouch', 'ownerPhone' => '+216 98 456 789', 'ownerUser' => $proprio,
                'latitude' => '35.6971', 'longitude' => '-0.6308', 'averageRating' => 4.5,
            ],
            [
                'name' => 'Marrakech Explorer',
                'description' => 'Caravane classique confortable pour découvrir Marrakech, l’Atlas et les vallées proches.',
                'vehicleType' => 'Caravane classique', 'city' => 'Marrakech', 'country' => 'MA',
                'pricePerDay' => '160.00',
                'imageUrl' => self::IMG['car1'],
                'images' => [self::IMG['car1'], self::IMG['car2'], self::IMG['car3'], self::IMG['sahara2']],
                'capacity' => 4, 'status' => 'disponible',
                'hasAirConditioning' => true, 'hasKitchen' => true, 'hasShower' => false,
                'hasToilet' => true, 'hasWifi' => false, 'hasGPS' => true, 'hasSolarPanel' => false,
                'ownerName' => 'Mehdi Chaouch', 'ownerPhone' => '+216 98 456 789', 'ownerUser' => $proprio,
                'latitude' => '31.6295', 'longitude' => '-7.9811', 'averageRating' => 4.4,
            ],
            [
                'name' => 'Tanger Brise Marine',
                'description' => 'Van aménagé avec tout le nécessaire pour longer le détroit de Gibraltar.',
                'vehicleType' => 'Van aménagé', 'city' => 'Tanger', 'country' => 'MA',
                'pricePerDay' => '140.00',
                'imageUrl' => self::IMG['van2'],
                'images' => [self::IMG['van2'], self::IMG['van1'], self::IMG['coast1']],
                'capacity' => 3, 'status' => 'disponible',
                'hasAirConditioning' => true, 'hasKitchen' => true, 'hasShower' => true,
                'hasToilet' => true, 'hasWifi' => true, 'hasGPS' => false, 'hasSolarPanel' => false,
                'ownerName' => 'Mehdi Chaouch', 'ownerPhone' => '+216 98 456 789', 'ownerUser' => $proprio,
                'latitude' => '35.7595', 'longitude' => '-5.8340', 'averageRating' => 4.6,
            ],
            [
                'name' => 'Atlas Cellule Compacte',
                'description' => 'Cellule amovible légère pour pickup, pensée pour les pistes de montagne et les bivouacs.',
                'vehicleType' => 'Cellule amovible', 'city' => 'Agadir', 'country' => 'MA',
                'pricePerDay' => '130.00',
                'imageUrl' => self::IMG['car3'],
                'images' => [self::IMG['car3'], self::IMG['car4'], self::IMG['sahara1']],
                'capacity' => 2, 'status' => 'disponible',
                'hasAirConditioning' => false, 'hasKitchen' => true, 'hasShower' => false,
                'hasToilet' => false, 'hasWifi' => false, 'hasGPS' => true, 'hasSolarPanel' => true,
                'ownerName' => 'Mehdi Chaouch', 'ownerPhone' => '+216 98 456 789', 'ownerUser' => $proprio,
                'latitude' => '30.4278', 'longitude' => '-9.5981', 'averageRating' => 4.5,
            ],
        ];

        $createdCaravans = [];
        foreach ($caravansData as $data) {
            $caravan = new Caravan();
            $caravan->setName($data['name'])
                ->setDescription($data['description'])
                ->setVehicleType($data['vehicleType'])
                ->setCity($data['city'])
                ->setCountry($data['country'])
                ->setPricePerDay($data['pricePerDay'])
                ->setImageUrl($data['imageUrl'])
                ->setImages($data['images'])
                ->setCapacity($data['capacity'])
                ->setStatus($data['status'])
                ->setHasAirConditioning($data['hasAirConditioning'])
                ->setHasKitchen($data['hasKitchen'])
                ->setHasShower($data['hasShower'])
                ->setHasToilet($data['hasToilet'])
                ->setHasWifi($data['hasWifi'])
                ->setHasGPS($data['hasGPS'])
                ->setHasSolarPanel($data['hasSolarPanel'])
                ->setOwnerName($data['ownerName'])
                ->setOwnerPhone($data['ownerPhone'])
                ->setOwnerUser($data['ownerUser'])
                ->setLatitude($data['latitude'])
                ->setLongitude($data['longitude'])
                ->setAverageRating($data['averageRating']);

            $manager->persist($caravan);
            $createdCaravans[] = $caravan;
        }

        // ========================================
        // 3️⃣ CRÉER DES RÉSERVATIONS
        // ========================================
        $reservationsData = [
            ['client' => $client1, 'caravan' => $createdCaravans[0], 'debut' => '2026-05-15', 'fin' => '2026-05-22', 'statut' => 'confirmee'],
            ['client' => $client1, 'caravan' => $createdCaravans[1], 'debut' => '2026-06-10', 'fin' => '2026-06-15', 'statut' => 'en_attente'],
        ];

        foreach ($reservationsData as $rData) {
            $debut = new \DateTime($rData['debut']);
            $fin   = new \DateTime($rData['fin']);
            $days  = $debut->diff($fin)->days;
            $prix  = $days * (float)$rData['caravan']->getPricePerDay();

            $reservation = new Reservation();
            $reservation->setClient($rData['client'])
                ->setCaravan($rData['caravan'])
                ->setDateDebut($debut)
                ->setDateFin($fin)
                ->setPrixTotal((string)$prix)
                ->setStatut($rData['statut']);

            $manager->persist($reservation);
        }

        // ========================================
        // 4️⃣ CRÉER DES MAINTENANCES
        // ========================================
        $maintenance1 = new Maintenance();
        $maintenance1->setCaravan($createdCaravans[0])
            ->setDate(new \DateTimeImmutable('2026-04-10'))
            ->setType('Vidange & Filtres')
            ->setCost('150.00')
            ->setComments('Entretien régulier effectué chez le concessionnaire.')
            ->setStatus('termine');
        $manager->persist($maintenance1);

        $maintenance2 = new Maintenance();
        $maintenance2->setCaravan($createdCaravans[1])
            ->setDate(new \DateTimeImmutable('2026-05-20'))
            ->setType('Réparation Pneus')
            ->setCost('80.00')
            ->setComments('Changement du pneu arrière gauche.')
            ->setStatus('planifie');
        $manager->persist($maintenance2);

        $manager->flush();
    }
}
