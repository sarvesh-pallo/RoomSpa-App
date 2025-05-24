import React, { useState } from 'react';
import { Image, View } from 'react-native';

type CountryData = {
    name: string;
    flag: string;
    callingCode: string;
};

const getCountryIsoFromCode = (countryCode: string): string => {

    if (countryCode === '91') {
        console.log('FlagImage: India detected, forcing "in" ISO code');
        return 'in';
    }
    
    const callingCodeToIso: Record<string, string> = {
        '1': 'us', '44': 'gb', '61': 'au', '64': 'nz', '66': 'th',
        '81': 'jp', '82': 'kr', '91': 'in', '86': 'cn', '49': 'de',
        '33': 'fr', '39': 'it', '34': 'es', '7': 'ru', '55': 'br',
        '52': 'mx', '971': 'ae', '65': 'sg', '60': 'my'
    };
    return callingCodeToIso[countryCode] || 'unknown';
};

const FlagImage = ({ countryData }: { countryData: CountryData }) => {

    const isIndia = 
        countryData.callingCode.includes('91') || 
        countryData.name.toLowerCase().includes('india') ||
        countryData.flag.includes('in.png');
    

        const initialFlagUrl = isIndia 
        ? 'https://flagcdn.com/w320/in.png' 
        : countryData.flag;
    
    const [flagUrl, setFlagUrl] = useState<string>(initialFlagUrl);
    const [flagLoadError, setFlagLoadError] = useState<boolean>(false);

    const handleFlagError = () => {

        if (!flagLoadError) {
            setFlagLoadError(true);
            const countryCode = countryData.callingCode.replace('+', '');
            

            if (countryCode === '91' || isIndia) {
                console.log('Forcing Indian flag in error handler');
                setFlagUrl('https://flagcdn.com/w320/in.png');
                return;
            }
            
            const countryIso = getCountryIsoFromCode(countryCode);
            
            if (countryIso !== 'unknown') {

                const alternateFormats = [
                    `https://flagcdn.com/h40/${countryIso}.png`,
                    `https://flagcdn.com/w80/${countryIso}.png`,
                    `https://flagsapi.com/${countryIso.toUpperCase()}/flat/64.png`
                ];
                
                console.log('Trying alternate flag URLs:', alternateFormats[0]);
                setFlagUrl(alternateFormats[0]);
            }
        }
    };

    return (
        flagUrl ? (
            <Image
                source={{ uri: flagUrl }}
                className="w-6 h-6 rounded-full"
                resizeMode="cover"
                onError={handleFlagError}
            />
        ) : (
            <View className="w-6 h-6 rounded-full bg-gray-300" />
        )
    );
};

export default FlagImage;
