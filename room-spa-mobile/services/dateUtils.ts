export const convertTimeToISOString = (
  timeString: string,
  dateString?: string
): string => {
  const [timePart, period] = timeString.split(' ');
  let [hours, minutes] = timePart.split(':').map(Number);
  
  if (period === 'PM' && hours < 12) {
    hours += 12;
  } else if (period === 'AM' && hours === 12) {
    hours = 0;
  }  
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  
  return date.toISOString();
};

export const parseDateString = (dateString: string): Date => {
  const date = new Date();
  
  if (dateString.startsWith('Today')) {
    return date;
  }
  
  if (dateString.startsWith('Tomorrow')) {
    date.setDate(date.getDate() + 1);
    return date;
  }
  
  const [day, month] = dateString.split(' ');
    const monthMap: { [key: string]: number } = {
    'Jan': 0, 'Feb': 1, 'Mar': 2, 'Apr': 3, 'May': 4, 'Jun': 5, 
    'Jul': 6, 'Aug': 7, 'Sep': 8, 'Oct': 9, 'Nov': 10, 'Dec': 11
  };
  
  if (monthMap[month] !== undefined) {
    date.setMonth(monthMap[month]);
    date.setDate(parseInt(day, 10));
  }
  
  return date;
};

export const combineDateTimeToISO = (
  dateString: string,
  timeString: string
): string => {
  const date = parseDateString(dateString);
  
  const [timePart, period] = timeString.split(' ');
  let [hours, minutes] = timePart.split(':').map(Number);
  
  if (period === 'PM' && hours < 12) {
    hours += 12;
  } else if (period === 'AM' && hours === 12) {
    hours = 0;
  }
  
  date.setHours(hours, minutes, 0, 0);
  
  return date.toISOString();
};
